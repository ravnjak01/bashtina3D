namespace Bastina3D.Infrastructure.Data.Seed;

public sealed class SeedSiteMediaDto
{
    public string Url { get; set; } = null!;

    public string? SourceUrl { get; set; }

    public string? Caption { get; set; }

    public string? Attribution { get; set; }

    public string? License { get; set; }

    public int SortOrder { get; set; }
}