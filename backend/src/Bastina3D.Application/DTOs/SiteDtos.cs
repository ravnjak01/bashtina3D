// Dtos/SiteDtos.cs
using Bastina3D.Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace Bastina3D.Application.DTOs;

public record SiteListItemDto(Guid Id, string Name, string Slug, SiteCategory Category,
    string? Municipality, double Longitude, double Latitude, string? HeroImageUrl,
int Rank);

public record ModelDto(string Url, double Scale, double HeadingDeg, double AltitudeOffsetM, long? FileSizeBytes, string? Format,
string? Attribution,
string? License);
public record MediaDto(string Url, string? Caption, string? Attribution, string? License, int SortOrder);
    
public record SiteDetailDto(Guid Id, string Name, string? NameEn, string Slug, string? Description, string? DescriptionEn,
    SiteCategory Category, HistoricalPeriod? Period, int? YearBuilt, string? Municipality, bool IsNationalMonument,
    double Longitude, double Latitude, double? ElevationM, string? WikidataId, string? HeroImageUrl, string? HeroImageAttribution,
string? HeroImageLicense,
string? HeroImageSourceUrl,
    ModelDto? Model, IReadOnlyList<MediaDto> Media);

public record CreateSiteRequest(
    [Required, MaxLength(300)] string Name,
    string? NameLocal,
    string? Description,
    SiteCategory Category,
    HistoricalPeriod? Period,
    [Range(-10000, 2100)]
    int? YearBuilt,
    string? Municipality,
    bool IsNationalMonument,
    [Range(-180, 180)] double Longitude,
    [Range(-90, 90)] double Latitude,
    string? WikidataId);

public class SiteQuery
{
    public string? Q { get; set; }
    public SiteCategory? Category { get; set; }
    public string? Bbox { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 50;
    public List<SiteCategory>? Categories { get; set; }
    public List<HistoricalPeriod>? Periods { get; set; }
    public bool NationalMonumentsOnly { get; set; }
}