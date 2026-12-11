namespace Bastina3D.Infrastructure.Data.Seed;

public sealed class SeedSiteModelDto
{
    public string Url { get; set; } = null!;

    public double Scale { get; set; } = 1.0;

    public double HeadingDeg { get; set; }

    public double AltitudeOffsetM { get; set; }

    public long? FileSizeBytes { get; set; }

    public string? Format { get; set; }

    public string? License { get; set; }

    public string? Attribution { get; set; }
}