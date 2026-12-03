using System.Net.Http.Json;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;
using Bastina3D.Application.Abstractions;
using Bastina3D.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Bastina3D.Application.Import;

public sealed record ImageImportResult(
    int SitesProcessed,
    int HeroImagesSet,
    int MediaAdded,
    int Skipped);

public sealed class WikimediaImageImporter(
    IAppDbContext db,
    HttpClient http)
{
    private const int MaxGalleryPerSite = 8;
    private const int ThumbWidth = 1024;
    private const string UserAgent = "Bastina3D/1.0 (https://bastina3d.local; contact@bastina3d.local)";

    private static readonly Regex ImageExtensionRegex = new(
        @"\.(jpe?g|png|webp)$",
        RegexOptions.Compiled | RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);

    public async Task<ImageImportResult> ImportImagesAsync(
        bool onlyMissing = false,
        int? limit = null,
        CancellationToken ct = default)
    {
        if (!http.DefaultRequestHeaders.UserAgent.Any())
            http.DefaultRequestHeaders.TryAddWithoutValidation("User-Agent", UserAgent);

        var query = db.Sites
            .Include(s => s.Media)
            .Where(s => s.WikidataId != null && s.WikidataId != "");

        if (onlyMissing)
            query = query.Where(s => s.HeroImageUrl == null && !s.Media.Any());

        query = query.OrderByDescending(s => s.Rank);

        if (limit is > 0)
            query = query.Take(limit.Value);

        var sites = await query.ToListAsync(ct);

        int processed = 0, heroesSet = 0, mediaAdded = 0, skipped = 0;

        foreach (var site in sites)
        {
            ct.ThrowIfCancellationRequested();

            var qid = site.WikidataId!.Trim().ToUpperInvariant();
            var wdData = await FetchWikidataClaimsAsync(qid, ct);
            if (wdData is null)
            {
                skipped++;
                continue;
            }

            processed++;
            var siteChanged = false;

            // 1. P18 glavna slika -> HeroImageUrl
            if (string.IsNullOrWhiteSpace(site.HeroImageUrl) && !string.IsNullOrWhiteSpace(wdData.ImageFileName))
            {
                var heroInfo = await FetchCommonsImageInfoAsync(wdData.ImageFileName, ct);
                if (heroInfo is not null && IsSupportedImageUrl(heroInfo.Url))
                {
                    site.HeroImageUrl = heroInfo.Url;
                    heroesSet++;
                    siteChanged = true;
                }
            }

            // 2. Galerija iz P373 Commons kategorije ili P18 fallback
            var existingUrls = site.Media
                .Select(m => m.Url)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            var candidates = new List<CommonsFileInfo>();

            if (!string.IsNullOrWhiteSpace(wdData.CommonsCategory))
            {
                var fromCat = await FetchCategoryImagesAsync(wdData.CommonsCategory, MaxGalleryPerSite, ct);
                candidates.AddRange(fromCat);
            }
            else if (!string.IsNullOrWhiteSpace(wdData.ImageFileName))
            {
                var single = await FetchCommonsImageInfoAsync(wdData.ImageFileName, ct);
                if (single is not null)
                    candidates.Add(single);
            }

            foreach (var file in candidates.Take(MaxGalleryPerSite))
            {
                if (!IsSupportedImageUrl(file.Url))
                    continue;

                if (string.IsNullOrWhiteSpace(site.HeroImageUrl))
                {
                    site.HeroImageUrl = file.Url;
                    heroesSet++;
                    siteChanged = true;
                }

                if (existingUrls.Add(file.Url))
                {
                    site.Media.Add(new SiteMedia
                    {
                        SiteId = site.Id,
                        Url = file.Url,
                        Caption = StripHtml(file.Description) ?? file.Title,
                        Attribution = StripHtml(file.Artist),
                        License = file.LicenseShortName
                    });
                    mediaAdded++;
                    siteChanged = true;
                }
            }

            if (siteChanged)
                site.UpdatedAtUtc = DateTime.UtcNow;

            await Task.Delay(120, ct); // pristojan tempo prema Wikimedia API-ju
        }

        await db.SaveChangesAsync(ct);
        return new ImageImportResult(processed, heroesSet, mediaAdded, skipped);
    }

    private async Task<WikidataSiteInfo?> FetchWikidataClaimsAsync(string qid, CancellationToken ct)
    {
        var url = $"https://www.wikidata.org/wiki/Special:EntityData/{Uri.EscapeDataString(qid)}.json";
        var doc = await http.GetFromJsonAsync<WikidataEntityResponse>(url, ct);
        if (doc?.Entities is null || !doc.Entities.TryGetValue(qid, out var entity) || entity.Claims is null)
            return null;

        string? p18File = null;
        if (entity.Claims.TryGetValue("P18", out var p18List))
        {
            p18File = p18List
                .FirstOrDefault(c => c.Mainsnak?.Datavalue?.Value is string)
                ?.Mainsnak?.Datavalue?.Value as string;
        }

        string? p373Category = null;
        if (entity.Claims.TryGetValue("P373", out var p373List))
        {
            p373Category = p373List
                .FirstOrDefault(c => c.Mainsnak?.Datavalue?.Value is string)
                ?.Mainsnak?.Datavalue?.Value as string;
        }

        return new WikidataSiteInfo(p18File, p373Category);
    }

    private async Task<CommonsFileInfo?> FetchCommonsImageInfoAsync(string fileName, CancellationToken ct)
    {
        var cleanTitle = fileName.StartsWith("File:", StringComparison.OrdinalIgnoreCase)
            ? fileName
            : $"File:{fileName}";

        var url =
            "https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*" +
            $"&titles={Uri.EscapeDataString(cleanTitle)}" +
            $"&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth={ThumbWidth}";

        var res = await http.GetFromJsonAsync<CommonsQueryResponse>(url, ct);
        var page = res?.Query?.Pages?.Values.FirstOrDefault();
        var info = page?.ImageInfo?.FirstOrDefault();
        if (page is null || info is null || page.Missing is not null)
            return null;

        var chosenUrl = info.ThumbUrl ?? info.Url;
        if (string.IsNullOrWhiteSpace(chosenUrl))
            return null;

        return MapCommonsFile(page.Title ?? cleanTitle, chosenUrl, info.ExtMetadata);
    }

    private async Task<List<CommonsFileInfo>> FetchCategoryImagesAsync(
        string categoryName,
        int maxCount,
        CancellationToken ct)
    {
        var normalizedCat = categoryName.StartsWith("Category:", StringComparison.OrdinalIgnoreCase)
            ? categoryName
            : $"Category:{categoryName}";

        var url =
            "https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*" +
            "&generator=categorymembers&gcmnamespace=6&gcmtype=file" +
            $"&gcmtitle={Uri.EscapeDataString(normalizedCat)}" +
            $"&gcmlimit={Math.Clamp(maxCount * 2, 10, 50)}" +
            $"&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth={ThumbWidth}";

        var res = await http.GetFromJsonAsync<CommonsQueryResponse>(url, ct);
        var pages = res?.Query?.Pages?.Values;
        if (pages is null || pages.Count == 0)
            return [];

        var result = new List<CommonsFileInfo>();
        foreach (var page in pages)
        {
            var info = page.ImageInfo?.FirstOrDefault();
            var chosenUrl = info?.ThumbUrl ?? info?.Url;
            if (string.IsNullOrWhiteSpace(chosenUrl))
                continue;

            var mapped = MapCommonsFile(page.Title ?? "", chosenUrl, info!.ExtMetadata);
            if (IsSupportedImageUrl(mapped.Url))
                result.Add(mapped);

            if (result.Count >= maxCount)
                break;
        }

        return result;
    }

    private static CommonsFileInfo MapCommonsFile(
        string title,
        string url,
        Dictionary<string, CommonsExtMetaValue>? meta)
    {
        string? GetMeta(string key) =>
            meta is not null && meta.TryGetValue(key, out var v) ? v.Value as string : null;

        var cleanTitle = title.StartsWith("File:", StringComparison.OrdinalIgnoreCase)
            ? Path.GetFileNameWithoutExtension(title[5..]).Replace('_', ' ')
            : title;

        return new CommonsFileInfo(
            Title: cleanTitle,
            Url: url,
            Description: GetMeta("ImageDescription"),
            Artist: GetMeta("Artist"),
            LicenseShortName: GetMeta("LicenseShortName"));
    }

    private static bool IsSupportedImageUrl(string? url) =>
        !string.IsNullOrWhiteSpace(url) &&
        Uri.TryCreate(url, UriKind.Absolute, out var uri) &&
        (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp) &&
        ImageExtensionRegex.IsMatch(uri.AbsolutePath);

    private static string? StripHtml(string? input)
    {
        if (string.IsNullOrWhiteSpace(input))
            return null;
        var noTags = Regex.Replace(input, "<[^>]+>", " ");
        var collapsed = Regex.Replace(noTags, @"\s+", " ").Trim();
        return string.IsNullOrWhiteSpace(collapsed) ? null : collapsed;
    }

    private sealed record WikidataSiteInfo(string? ImageFileName, string? CommonsCategory);

    private sealed record CommonsFileInfo(
        string Title,
        string Url,
        string? Description,
        string? Artist,
        string? LicenseShortName);

    private sealed class WikidataEntityResponse
    {
        [JsonPropertyName("entities")]
        public Dictionary<string, WikidataEntity>? Entities { get; set; }
    }

    private sealed class WikidataEntity
    {
        [JsonPropertyName("claims")]
        public Dictionary<string, List<WikidataClaim>>? Claims { get; set; }
    }

    private sealed class WikidataClaim
    {
        [JsonPropertyName("mainsnak")]
        public WikidataSnak? Mainsnak { get; set; }
    }

    private sealed class WikidataSnak
    {
        [JsonPropertyName("datavalue")]
        public WikidataDatavalue? Datavalue { get; set; }
    }

    private sealed class WikidataDatavalue
    {
        [JsonPropertyName("value")]
        public object? Value { get; set; }
    }

    private sealed class CommonsQueryResponse
    {
        [JsonPropertyName("query")]
        public CommonsQueryData? Query { get; set; }
    }

    private sealed class CommonsQueryData
    {
        [JsonPropertyName("pages")]
        public Dictionary<string, CommonsPage>? Pages { get; set; }
    }

    private sealed class CommonsPage
    {
        [JsonPropertyName("title")]
        public string? Title { get; set; }

        [JsonPropertyName("missing")]
        public string? Missing { get; set; }

        [JsonPropertyName("imageinfo")]
        public List<CommonsImageInfo>? ImageInfo { get; set; }
    }

    private sealed class CommonsImageInfo
    {
        [JsonPropertyName("url")]
        public string? Url { get; set; }

        [JsonPropertyName("thumburl")]
        public string? ThumbUrl { get; set; }

        [JsonPropertyName("extmetadata")]
        public Dictionary<string, CommonsExtMetaValue>? ExtMetadata { get; set; }
    }

    private sealed class CommonsExtMetaValue
    {
        [JsonPropertyName("value")]
        public object? Value { get; set; }
    }
}