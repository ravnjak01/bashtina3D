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
        ),
        CreateSite(
            slug: "vijecnica-sarajevo",
            name: "Gradska vijećnica Sarajevo",
            nameEn: "Sarajevo City Hall",
            description: "Gradska vijećnica u Sarajevu jedan je od najreprezentativnijih i najprepoznatljivijih objekata " +
            "iz austrougarskog perioda u Bosni i Hercegovini, građen u pseudomaurskom stilu po uzoru na islamsku " +
            "arhitekturu Španije i sjeverne Afrike. Izgradnja je započela 1892. godine, a svečano je otvorena 1896. godine " +
            "kao sjedište gradske uprave. Nakon Drugog svjetskog rata u zgradi je smještena Nacionalna i univerzitetska " +
            "biblioteka Bosne i Hercegovine, a tokom opsade Sarajeva u augustu 1992. godine teško je oštećena i zapaljena, " +
            "pri čemu je uništen veliki dio knjižnog fonda. Nakon dugogodišnje obnove, Vijećnica je ponovo otvorena 2014. godine " +
            "i danas predstavlja nacionalni spomenik Bosne i Hercegovine te simbol kulturnog naslijeđa, suživota i obnove.",
            descriptionEn: "Sarajevo City Hall (Vijećnica) is one of the most representative and recognizable buildings " +
            "from the Austro-Hungarian period in Bosnia and Herzegovina, built in the pseudo-Moorish style inspired by " +
            "the Islamic architecture of Spain and North Africa. Construction began in 1892 and the building was formally " +
            "inaugurated in 1896 as the seat of city administration. After World War II, it housed the National and University " +
            "Library of Bosnia and Herzegovina, and during the siege of Sarajevo in August 1992 it was severely damaged and " +
            "set on fire, destroying a vast portion of its library collection. Following extensive restoration, Vijećnica " +
            "reopened in 2014 and stands today as a National Monument of Bosnia and Herzegovina and a symbol of cultural " +
            "heritage, coexistence, and renewal.",
            category: SiteCategory.Monument,
            municipality: "Sarajevo",
            isNationalMonument: true,
            period: "19th century",
            lon: 18.43339,
            lat: 43.85917,
            isFeatured: true,
            displayPriority: 80,
            sourceName: "Komisija za očuvanje nacionalnih spomenika BiH",
            sourceUrl: "https://kons.gov.ba/"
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