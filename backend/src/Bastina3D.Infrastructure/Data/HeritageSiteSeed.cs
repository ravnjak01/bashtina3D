using Bastina3D.Common.Domain;
using Bastina3D.Domain.Entities;
using Bastina3D.Domain.Enums;

namespace Bastina3D.Infrastructure.Data;

public static class HeritageSiteSeed
{
    public static readonly List<HeritageSite> Sites =
    [
        CreateSite(
            slug: "stari-most",
            name: "Stari most sa starim gradom Mostar",
            nameEn: "Old Bridge Area of the Old City of Mostar",
            description: "Historijski grad Mostar, koji se prostire duž duboke doline rijeke Neretve, " +
            "razvio se u 15. i 16. stoljeću kao osmanski pogranični grad, a potom i tokom austrougarskog perioda u 19. i 20. stoljeću." +
            " Mostar je odavno poznat po svojim starim turskim kućama i Starom mostu, po kojem je i dobio ime. Međutim, " +
            "u sukobu tokom 1990-ih godina uništen je veći dio historijskog jezgra grada i Stari most, " +
            "čiju je gradnju projektovao čuveni arhitekt Sinan. Stari most je u novije vrijeme obnovljen, a mnogi objekti u Starom gradu restaurirani " +
            "su ili ponovo izgrađeni uz doprinos međunarodnog naučnog odbora koji je osnovao UNESCO. Područje Starog mosta, sa svojim predosmanskim, " +
            "istočnoosmanskim, mediteranskim i zapadnoevropskim arhitektonskim obilježjima, izvanredan je primjer multikulturalnog urbanog naselja. " +
            "Obnovljeni Stari most i Stari grad Mostar predstavljaju simbol pomirenja, međunarodne saradnje te suživota različitih kulturnih, etničkih i vjerskih zajednica.",
            descriptionEn: "The historic town of Mostar, spanning a deep valley of the Neretva River," +
            " developed in the 15th and 16th centuries as an Ottoman frontier town and during the Austro-Hungarian period in the 19th and 20th centuries. " +
            "Mostar has long been known for its old Turkish houses and Old Bridge," +
            " Stari Most, after which it is named. In the 1990s conflict, however, most of the historic town and the Old Bridge," +
            " designed by the renowned architect Sinan, was destroyed. " +
            "The Old Bridge was recently rebuilt and many of the edifices in the Old Town have been restored or rebuilt with the contribution" +
            " of an international scientific committee established by UNESCO. The Old Bridge area, with its pre-Ottoman, eastern Ottoman," +
            " Mediterranean and western European architectural features, is an outstanding example of a multicultural urban settlement. " +
            "The reconstructed Old Bridge and Old City of Mostar is a symbol of reconciliation, international co-operation and of the " +
            "coexistence of diverse cultural, ethnic and religious communities.",
            category: SiteCategory.Bridge,
            municipality: "Mostar",
            isNationalMonument: true,
            period: "16th century",
            lon: 17.8150,
            lat: 43.3372,
            isFeatured: true,
            displayPriority: 100,
            sourceName: "UNESCO",
            sourceUrl: "https://whc.unesco.org/"
        )
    ];

    private static HeritageSite CreateSite(
        string slug,
        string name,
        string nameEn,
        string description,
        string descriptionEn,
        SiteCategory category,
        string municipality,
        bool isNationalMonument,
        string period,
        double lon,
        double lat,
        bool isFeatured = false,
        int displayPriority = 0,
        string? sourceName = null,
        string? sourceUrl = null)
    {
        return new HeritageSite
        {
            Id = SeedIds.FromKey($"HeritageSite:{slug}"),
            Name = name,
            NameEn = nameEn,
            Slug = slug,
            Description = description,
            DescriptionEn = descriptionEn,
            Category = category,
            Municipality = municipality,
            IsNationalMonument = isNationalMonument,
            Location = Geo.CreatePoint(lon, lat),
            IsPublished = true,
            IsFeatured = isFeatured,
            DisplayPriority = displayPriority,
            SourceName = sourceName,
            SourceUrl = sourceUrl,
            LastVerifiedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
        };
    }
}