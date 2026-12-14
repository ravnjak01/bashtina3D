using Bastina3D.Application.Abstractions;
using Bastina3D.Application.Common;
using Bastina3D.Application.Import;
using Bastina3D.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Bastina3D.Application.Standardization;

public sealed record DeduplicateGroupResult(
    string Reason,
    string Key,
    Guid KeptSiteId,
    IReadOnlyList<Guid> RemovedSiteIds);

public sealed record DeduplicateReport(
    bool Applied,
    int GroupsProcessed,
    int SitesRemoved,
    IReadOnlyList<DeduplicateGroupResult> Groups);

public sealed class SiteDeduplicator(
    IAppDbContext db
   // SiteStandardizer standardizer
    )
{
//    public async Task<DeduplicateReport> DeduplicateAsync(
//        bool apply,
//        bool includeProximity,
//        CancellationToken ct = default)
//    {
//        var sites = await db.Sites
//            .Include(s => s.Media)
//            .Include(s => s.Model)
//            .ToListAsync(ct);

//        var byId = sites.ToDictionary(s => s.Id);
//        var removedIds = new HashSet<Guid>();
//        var results = new List<DeduplicateGroupResult>();

//        var report = await standardizer.RunAsync(apply: false, ct);

//        foreach (var group in report.Duplicates)
//        {
//            if (group.Reason == "name+proximity" && !includeProximity)
//                continue;

//            var candidates = group.SiteIds
//                .Select(id => Guid.TryParse(id, out var guid) && byId.TryGetValue(guid, out var site) ? site : null)
//                .Where(s => s is not null && !removedIds.Contains(s.Id))
//                .Cast<HeritageSite>()
//                .DistinctBy(s => s.Id)
//                .ToList();

//            if (candidates.Count <= 1)
//                continue;

//            var keeper = candidates
//                .OrderByDescending(ScoreCompleteness)
//                .ThenBy(s => s.Slug.Length)
//                .First();

//            var duplicates = candidates.Where(s => s.Id != keeper.Id).ToList();
//            if (duplicates.Count == 0)
//                continue;

//            foreach (var dup in duplicates)
//            {
//                keeper.AbsorbFrom(dup);
//                removedIds.Add(dup.Id);
//            }

//            keeper.Rank = RankCalculator.Compute(keeper);
//            results.Add(new DeduplicateGroupResult(
//                group.Reason,
//                group.Key,
//                keeper.Id,
//                duplicates.Select(d => d.Id).ToList()));
//        }

//        if (apply && removedIds.Count > 0)
//        {
//            var toDelete = sites.Where(s => removedIds.Contains(s.Id)).ToList();
//            db.Sites.RemoveRange(toDelete);
//            await db.SaveChangesAsync(ct);
//        }

//        return new DeduplicateReport(
//            Applied: apply,
//            GroupsProcessed: results.Count,
//            SitesRemoved: apply ? removedIds.Count : 0,
//            Groups: results);
//    }

    private static int ScoreCompleteness(HeritageSite s)
{
    var score = 0;
    if (s.Model is not null) score += 100;
    if (!string.IsNullOrWhiteSpace(s.WikidataId)) score += 50;
    if (!string.IsNullOrWhiteSpace(s.Description)) score += 25;
    if (!string.IsNullOrWhiteSpace(s.HeroImageUrl)) score += 15;
    if (s.Media.Count > 0) score += 15;
    if (s.IsNationalMonument) score += 20;
    score += Math.Max(0, s.Rank);
    return score;
     }
}