using Bastina3D.Domain.Enums;
using NetTopologySuite.Geometries;
namespace Bastina3D.Domain.Entities
{

    //sljedece ocistiti bazu,rucno dodavati bitne lokalitete,potrebno promjeniti ime aplikacije
    public class HeritageSite
    {
        public Guid Id { get; set; } = Guid.NewGuid();

        public string Name { get; set; } = default!;
        public string? NameEn { get; set; }
        public string Slug { get; set; } = default!;

        public string? Description { get; set; }
        public string? DescriptionEn { get; set; }

        public SiteCategory Category { get; set; }
        public HistoricalPeriod? Period { get; set; }
        public int? YearBuilt { get; set; }

        public string? Municipality { get; set; }
        public bool IsNationalMonument { get; set; }

        public Point Location { get; set; } = default!;
        public double? ElevationM { get; set; }

        // External identifiers
        public string? WikidataId { get; set; }
        public string? OsmType { get; set; }
        public long? OsmId { get; set; }

        // Media and 3D
        public string? HeroImageUrl { get; set; }
        public string? HeroImageAttribution { get; set; }
        public string? HeroImageLicense { get; set; }


        public SiteModel3D? Model { get; set; }
        public List<SiteMedia> Media { get; set; } = new();

        // Editorial settings
        public bool IsPublished { get; set; }
        public bool IsFeatured { get; set; }
        public int DisplayPriority { get; set; }

        // Data provenance
        public string? SourceName { get; set; }
        public string? SourceUrl { get; set; }
        public DateTime? LastVerifiedAt { get; set; }

        // Map ranking
        public int Rank { get; set; }

        // Timestamps
        public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;


        public void AbsorbFrom(HeritageSite duplicate)
        {
            ArgumentNullException.ThrowIfNull(duplicate);
            if (duplicate.Id == Id)
                return;

            Name ??= duplicate.Name;
            NameEn ??= duplicate.NameEn;
            Description ??= duplicate.Description;
            DescriptionEn ??= duplicate.DescriptionEn;
            Period ??= duplicate.Period;
            YearBuilt ??= duplicate.YearBuilt;
            Municipality ??= duplicate.Municipality;
            ElevationM ??= duplicate.ElevationM;
            WikidataId ??= duplicate.WikidataId;
            HeroImageUrl ??= duplicate.HeroImageUrl;

            if (OsmId is null && duplicate.OsmId is not null)
            {
                OsmType = duplicate.OsmType;
                OsmId = duplicate.OsmId;
            }

            IsNationalMonument = IsNationalMonument || duplicate.IsNationalMonument;

            if (Category == SiteCategory.Other && duplicate.Category != SiteCategory.Other)
                Category = duplicate.Category;

            if (Model is null && duplicate.Model is not null)
            {
                Model = duplicate.Model;
                duplicate.Model = null;
            }

            var existingUrls = Media
                .Select(m => m.Url)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            foreach (var item in duplicate.Media.ToList())
            {
                if (existingUrls.Add(item.Url))
                {
                    item.SiteId = Id;
                    Media.Add(item);
                }
            }

            UpdatedAtUtc = DateTime.UtcNow;
        }
    }
}
