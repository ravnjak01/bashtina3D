using Bastina3D.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using NetTopologySuite.Geometries;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Bastina3D.Infrastructure.Data.Seed;

public static class DbSeeder
{
    private static readonly string SeedFilePath =
        Path.Combine(
            AppContext.BaseDirectory,
            "Data",
            "Seed",
            "sites.json"
        );

    public static async Task SeedAsync(
        AppDbContext db,
        string? webRootPath = null,
        CancellationToken ct = default)
    {
        await SeedSitesAsync(db, webRootPath, ct);
    }

    public static async Task SeedSitesAsync(
        AppDbContext db,
        string? webRootPath = null,
        CancellationToken ct = default)
    {
        if (!File.Exists(SeedFilePath))
        {
            throw new FileNotFoundException(
                "sites.json nije pronađen.",
                SeedFilePath
            );
        }

        var options = new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        };

        options.Converters.Add(
            new JsonStringEnumConverter()
        );

        await using var stream = File.OpenRead(SeedFilePath);

        var sites = await JsonSerializer.DeserializeAsync<
            List<SeedSiteDto>
        >(stream, options, ct);

        if (sites is null)
            return;

        foreach (var dto in sites)
        {
            if (!dto.IsReady)
                continue;

            var exists = await db.Sites
                .AnyAsync(s => s.Slug == dto.Slug, ct);

            if (exists)
                continue;

            var site = MapToEntity(dto);

            db.Sites.Add(site);

            if (dto.Model is not null)
            {
                db.Set<SiteModel3D>().Add(
                    MapModel(dto.Model, site, webRootPath)
                );
            }

            foreach (var mediaDto in dto.Media)
            {
                db.Set<SiteMedia>().Add(
                    MapMedia(mediaDto, site)
                );
            }
        }

        await db.SaveChangesAsync(ct);
    }

    private static HeritageSite MapToEntity(
        SeedSiteDto dto)
    {
        return new HeritageSite
        {
            Id = SeedIds.FromKey(
                $"HeritageSite:{dto.Slug}"
            ),

            Name = dto.Name,
            NameEn = dto.NameEn,
            Slug = dto.Slug,

            Description = dto.Description,
            DescriptionEn = dto.DescriptionEn,

            Category = dto.Category,
            Period = dto.Period,
            YearBuilt = dto.YearBuilt,

            Municipality = dto.Municipality,
            IsNationalMonument = dto.IsNationalMonument,

            Location = new Point(
                dto.Longitude,
                dto.Latitude)
            {
                SRID = 4326
            },

            HeroImageUrl = dto.HeroImageUrl,
            HeroImageAttribution = dto.HeroImageAttribution,
            HeroImageLicense = dto.HeroImageLicense,

            IsPublished = dto.IsPublished,
            IsFeatured = dto.IsFeatured,
            DisplayPriority = dto.DisplayPriority,
            Rank = dto.Rank,

            SourceName = dto.SourceName
        };
    }

    private static SiteModel3D MapModel(
        SeedSiteModelDto dto,
        HeritageSite site,
        string? webRootPath)
    {
        long? fileSize = dto.FileSizeBytes;

        if (string.IsNullOrWhiteSpace(
                webRootPath) == false)
        {
            var physicalPath = GetPhysicalPath(
                webRootPath,
                dto.Url
            );

            if (File.Exists(physicalPath))
                fileSize = new FileInfo(physicalPath).Length;
        }

        return new SiteModel3D
        {
            Id = SeedIds.FromKey(
                $"SiteModel3D:{site.Slug}:{dto.Url}"
            ),

            SiteId = site.Id,
            Url = dto.Url,

            Scale = dto.Scale,
            HeadingDeg = dto.HeadingDeg,
            AltitudeOffsetM = dto.AltitudeOffsetM,

            FileSizeBytes = fileSize,
            Format = dto.Format,
            License = dto.License,
            Attribution = dto.Attribution
        };
    }

    private static SiteMedia MapMedia(
        SeedSiteMediaDto dto,
        HeritageSite site)
    {
        return new SiteMedia
        {
            Id = SeedIds.FromKey(
                $"SiteMedia:{site.Slug}:{dto.Url}"
            ),

            SiteId = site.Id,
            Url = dto.Url,
            SourceUrl = dto.SourceUrl,
            Caption = dto.Caption,
            Attribution = dto.Attribution,
            License = dto.License,
            SortOrder = dto.SortOrder
        };
    }

    private static string GetPhysicalPath(
        string webRootPath,
        string url)
    {
        var relativePath = url.TrimStart('/')
            .Replace('/', Path.DirectorySeparatorChar);

        return Path.GetFullPath(
            Path.Combine(webRootPath, relativePath)
        );
    }
}