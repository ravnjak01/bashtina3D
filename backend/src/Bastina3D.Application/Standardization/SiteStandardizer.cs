//using Bastina3D.Application.Abstractions;
//using Bastina3D.Application.Common;
//using Bastina3D.Application.Import;
//using Bastina3D.Domain.Entities;
//using Bastina3D.Domain.Enums;
//using Microsoft.EntityFrameworkCore;

//namespace Bastina3D.Application.Standardization;

//public sealed record DuplicateGroup(string Reason, string Key, IReadOnlyList<string> SiteIds);

//public sealed record StandardizationReport(
//    int Scanned,
//    int NamesFixed,
//    int MunicipalitiesFixed,
//    int PeriodsFixed,
//    int CategoriesFixed,
//    IReadOnlyList<DuplicateGroup> Duplicates);

///// <summary>
///// One-off / on-demand cleanup of rows that already exist. Run with apply=false first (dry run).
///// Never changes Slug (URLs stay stable) and never deletes/merges rows - duplicates are only REPORTED,
///// because sites can already have media / 3D models attached that need a deliberate merge.
///// </summary>
//public sealed class SiteStandardizer(IAppDbContext db)
//{
//    private const int MaxNameLength = 300;
//    private const int MaxMunicipalityLength = 150;

//    public async Task<StandardizationReport> RunAsync(bool apply, CancellationToken ct)
//    {
//        var sites = await db.Sites.ToListAsync(ct);
//        var catalog = new MunicipalityCatalog(sites.Select(s => s.Municipality));

//        int names = 0, munis = 0, periods = 0, categories = 0;

//        foreach (var s in sites)
//        {
//            var name = NameNormalizer.Limit(NameNormalizer.Clean(s.Name), MaxNameLength);
//            if (name is not null && name != s.Name)
//            {
//                s.Name = name;
//                names++;
//            }

 

//            var muni = catalog.Resolve(s.Municipality, MaxMunicipalityLength);
//            if (muni != s.Municipality)
//            {
//                s.Municipality = muni;
//                munis++;
//            }

//            if (s.YearBuilt is not null)
//            {
//                var period = OsmTagMapper.PeriodFromYear(s.YearBuilt);
//                if (period is not null && !Equals(period, s.Period))
//                {
//                    s.Period = period;
//                    periods++;
//                }
//            }

//            if (!Enum.IsDefined(s.Category))
//            {
//                s.Category = SiteCategory.Other;
//                categories++;
//            }
//        }

//        var duplicates = FindDuplicates(sites);

//        if (apply)
//            await db.SaveChangesAsync(ct);

//        return new StandardizationReport(sites.Count, names, munis, periods, categories, duplicates);
//    }

//    private static List<DuplicateGroup> FindDuplicates(List<HeritageSite> sites)
//    {
//        var result = new List<DuplicateGroup>();

//        // These MUST be resolved before the unique indexes are added.
//        result.AddRange(sites
//            .Where(s => !string.IsNullOrWhiteSpace(s.WikidataId))
//            .GroupBy(s => s.WikidataId!, StringComparer.OrdinalIgnoreCase)
//            .Where(g => g.Count() > 1)
//            .Select(g => new DuplicateGroup("wikidata", g.Key, g.Select(x => x.Id.ToString()!).ToList())));

//        result.AddRange(sites
//            .Where(s => !string.IsNullOrWhiteSpace(s.OsmType) && s.OsmId is not null)
//            .GroupBy(s => $"{s.OsmType}/{s.OsmId}")
//            .Where(g => g.Count() > 1)
//            .Select(g => new DuplicateGroup("osm", g.Key, g.Select(x => x.Id.ToString()!).ToList())));

//        // Probable duplicates: same normalised name, close together.
//        foreach (var g in sites
//                     .GroupBy(s => NameNormalizer.Key(s.Name))
//                     .Where(g => g.Count() > 1 && SiteIndex.IsMatchable(g.Key)))
//        {
//            var clusters = new List<List<HeritageSite>>();
//            foreach (var s in g)
//            {
//                var cluster = clusters.FirstOrDefault(c => SiteIndex.WithinRadius(c[0], s));
//                if (cluster is null) clusters.Add([s]);
//                else cluster.Add(s);
//            }

//            result.AddRange(clusters
//                .Where(c => c.Count > 1)
//                .Select(c => new DuplicateGroup("name+proximity", g.Key, c.Select(x => x.Id.ToString()!).ToList())));
//        }

//        return result;
//    }
//}