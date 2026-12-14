//using System.Text.RegularExpressions;
//using Bastina3D.Application.Abstractions;
//using Bastina3D.Application.Common;
//using Bastina3D.Application.Interfaces;
//using Bastina3D.Domain.Entities;
//using Bastina3D.Domain.Enums;
//using Bastina3D.Domain;
//using Microsoft.EntityFrameworkCore;
//using Bastina3D.Common.Domain;
//using Bastina3D.Application.Standardization;

//namespace Bastina3D.Application.Import;

//public partial class OsmImporter(IAppDbContext db, IOverpassClient overpass) : IHeritageImporter
//{
//    private const int MaxNameLength = 300;
//    private const int MaxSlugLength = 200;
//    private const int MaxMunicipalityLength = 150;

//    private static readonly Regex WikidataIdRegex = new(
//        @"^Q\d{1,15}$",
//        RegexOptions.Compiled | RegexOptions.CultureInvariant);

//    public async Task<ImportResult> ImportFromOsmAsync(CancellationToken ct)
//    {
//        var elements = await overpass.FetchHeritageElementsAsync(ct);

//        var existing = await db.Sites.ToListAsync(ct);
//        var index = new SiteIndex(existing);
//        var municipalities = new MunicipalityCatalog(existing.Select(s => s.Municipality));
//        var slugs = new HashSet<string>(
//            existing.Where(s => !string.IsNullOrWhiteSpace(s.Slug)).Select(s => s.Slug),
//            StringComparer.OrdinalIgnoreCase);

//        int created = 0, updated = 0, skipped = 0;

//        foreach (var el in elements)
//        {
//            ct.ThrowIfCancellationRequested();

//            var rawName = OsmTagMapper.GetName(el.Tags);
//            var name = Truncate(NameNormalizer.Clean(rawName), MaxNameLength);
//            if (name is null)
//            {
//                skipped++;
//                continue;
//            }

//            if (!IsValidWgs84(el.Lat, el.Lon))
//            {
//                skipped++;
//                continue;
//            }

//            el.Tags.TryGetValue("wikidata", out var rawWikidata);
//            var wikidata = !string.IsNullOrWhiteSpace(rawWikidata) && WikidataIdRegex.IsMatch(rawWikidata.Trim())
//                ? rawWikidata.Trim().ToUpperInvariant()
//                : null;

//            // Duplicate check: OSM id -> Wikidata -> normalised name within ~250 m.
//            var (site, match) = index.Find(el.Type, el.Id, wikidata, name, el.Lat, el.Lon);

//            var year = OsmTagMapper.ParseYear(el.Tags);
//            var period = OsmTagMapper.PeriodFromYear(year);
//            var municipality = municipalities.Resolve(OsmTagMapper.GetMunicipality(el.Tags), MaxMunicipalityLength);
//            var category = StandardizeCategory(OsmTagMapper.MapCategory(el.Tags));
//            var nameLocal = BuildLocalName(OsmTagMapper.GetLocalName(el.Tags), rawName, name);
//            var location = Geo.CreatePoint(el.Lon, el.Lat); // (lon, lat) - SRID 4326

//            if (site is null)
//            {
//                var slug = Truncate(SlugGenerator.Unique(name, slugs), MaxSlugLength)!;
//                slugs.Add(slug);

//                site = new HeritageSite
//                {
//                    Name = name,
//                    Slug = slug,
//                    Category = category,
//                    YearBuilt = year,
//                    Period = period,
//                    Municipality = municipality,
//                    Location = location,
//                    WikidataId = wikidata,
//                    OsmType = el.Type,
//                    OsmId = el.Id,
//                    CreatedAtUtc = DateTime.UtcNow,
//                    UpdatedAtUtc = DateTime.UtcNow
//                };
//                site.Rank = RankCalculator.Compute(site);

//                db.Sites.Add(site);
//                index.Add(site);
//                created++;
//            }
//            else
//            {
//                // Nikad ne prepisuj ručno uređene opise/nazive; samo popuni prazna polja i standardiziraj kategoriju/općinu/period.

//                // Geometry follows the OSM object that "owns" this site. A twin element (node+way, or a
//                // name-proximity match) must not drag the point back and forth between runs.
//                var ownsGeometry = site.OsmId is null || (site.OsmType == el.Type && site.OsmId == el.Id);
//                if (ownsGeometry)
//                    site.Location = location;

//                if (site.OsmId is null)
//                {
//                    site.OsmType = el.Type;
//                    site.OsmId = el.Id;
//                }

//                // Never assign a QID that already belongs to another row (unique index would throw).
//                if (wikidata is not null && site.WikidataId is null && index.FindByWikidata(wikidata) is null)
//                    site.WikidataId = wikidata;

//                site.YearBuilt ??= year;
//                site.Period ??= OsmTagMapper.PeriodFromYear(site.YearBuilt);
//                site.Municipality = municipalities.Resolve(site.Municipality, MaxMunicipalityLength) ?? municipality;

//                if (!Enum.IsDefined(site.Category))
//                    site.Category = SiteCategory.Other;
//                if (site.Category == SiteCategory.Other && category != SiteCategory.Other)
//                    site.Category = category;

//                site.Rank = RankCalculator.Compute(site);
//                site.UpdatedAtUtc = DateTime.UtcNow;

//                index.Add(site); // pick up newly-filled ids so later elements in this batch match too
//                updated++;
//            }
//        }

//        await db.SaveChangesAsync(ct);
//        return new ImportResult(elements.Count, created, updated, skipped);
//    }

//    private static SiteCategory StandardizeCategory(SiteCategory c) =>
//        Enum.IsDefined(c) ? c : SiteCategory.Other;

//    /// <summary>Original-script name (e.g. Cyrillic), only when it adds information beyond the Latin display name.</summary>
//    private static string? BuildLocalName(string? localRaw, string? rawName, string name)
//    {
//        var local = NameNormalizer.CleanKeepScript(localRaw);
//        if (local is null && NameNormalizer.HasCyrillic(rawName))
//            local = NameNormalizer.CleanKeepScript(rawName);

//        return local is null || string.Equals(local, name, StringComparison.Ordinal)
//            ? null
//            : Truncate(local, MaxNameLength);
//    }

//    private static bool IsValidWgs84(double lat, double lon) =>
//        !double.IsNaN(lat) && !double.IsInfinity(lat) &&
//        !double.IsNaN(lon) && !double.IsInfinity(lon) &&
//        lat is >= -90.0 and <= 90.0 &&
//        lon is >= -180.0 and <= 180.0;

//    private static string? Truncate(string? value, int maxLength) => NameNormalizer.Limit(value, maxLength);
//}