using Bastina3D.Domain.Enums;

namespace Bastina3D.Infrastructure.Data.Seed;

public sealed class SeedSiteDto
{
    public string Slug { get; set; } = null!;

    public string Name { get; set; } = null!;

    public string? NameEn { get; set; }

    public string? Description { get; set; }

    public string? DescriptionEn { get; set; }

    public SiteCategory Category { get; set; }

    public HistoricalPeriod? Period { get; set; }

    public int? YearBuilt { get; set; }

    public string? Municipality { get; set; }

    public bool IsNationalMonument { get; set; }

    public double Latitude { get; set; }

    public double Longitude { get; set; }

    public string? HeroImageUrl { get; set; }

    public string? HeroImageAttribution { get; set; }

    public string? HeroImageLicense { get; set; }

    public SeedSiteModelDto? Model { get; set; }

    public List<SeedSiteMediaDto> Media { get; set; } = [];

    public bool IsPublished { get; set; }

    public bool IsFeatured { get; set; }

    public int DisplayPriority { get; set; }

    public int Rank { get; set; }

    public string? SourceName { get; set; }

    public bool IsReady { get; set; }
}