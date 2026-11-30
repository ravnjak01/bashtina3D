using Bastina3D.Application.Common;
using Bastina3D.Domain.Entities;

namespace Bastina3D.Application.Standardization;

public enum SiteMatch { None, Osm, Wikidata, NameProximity }

/// <summary>
/// In-memory duplicate detector. Match order (strongest first):
///   1. OSM type+id        - exact same OSM object
///   2. Wikidata QID       - same real-world entity (node + way, re-mapped objects)
///   3. Name key + radius  - same normalised name within NameMatchRadiusMeters
/// </summary>
public sealed class SiteIndex
{
    public const double NameMatchRadiusMeters = 250;
    private const int MinKeyLength = 5;

    // Names that are too generic to dedupe on (many different "Stećak"/"Džamija" objects legitimately exist nearby).
    private static readonly HashSet<string> GenericKeys = new(StringComparer.Ordinal)
    {
        "spomenik", "crkva", "dzamija", "mesdzid", "most", "kula", "groblje", "cesma", "cesme",
        "stecak", "stecci", "nekropola", "kapela", "tabija", "cuprija", "turbe", "musala", "mezarje",
        "memorijal", "tvrdava", "grad", "hamam", "han", "satkula", "kasarna", "spomenobiljezje", "spomenploca"
    };

    private readonly Dictionary<(string Type, long Id), HeritageSite> _byOsm = new();
    private readonly Dictionary<string, HeritageSite> _byWikidata = new(StringComparer.OrdinalIgnoreCase);
    private readonly Dictionary<string, List<HeritageSite>> _byName = new(StringComparer.Ordinal);

    public SiteIndex(IEnumerable<HeritageSite> sites)
    {
        foreach (var s in sites) Add(s);
    }

    public static bool IsMatchable(string key) => key.Length >= MinKeyLength && !GenericKeys.Contains(key);

    public static bool WithinRadius(HeritageSite a, HeritageSite b) =>
        a.Location is not null && b.Location is not null &&
        GeoDistance.Meters(a.Location.Y, a.Location.X, b.Location.Y, b.Location.X) <= NameMatchRadiusMeters;

    public HeritageSite? FindByWikidata(string wikidata) => _byWikidata.GetValueOrDefault(wikidata);

    /// <summary>Idempotent - call again after a site gains an OSM id / Wikidata id / new name.</summary>
    public void Add(HeritageSite s)
    {
        if (!string.IsNullOrWhiteSpace(s.OsmType) && s.OsmId is { } osmId)
            _byOsm.TryAdd((s.OsmType, osmId), s);

        if (!string.IsNullOrWhiteSpace(s.WikidataId))
            _byWikidata.TryAdd(s.WikidataId, s);

        foreach (var key in new[] { NameNormalizer.Key(s.Name), NameNormalizer.Key(s.NameLocal) }.Distinct())
        {
            if (!IsMatchable(key)) continue;
            if (!_byName.TryGetValue(key, out var list))
                _byName[key] = list = [];
            if (!list.Contains(s)) list.Add(s);
        }
    }

    public (HeritageSite? Site, SiteMatch Kind) Find(
        string osmType, long osmId, string? wikidata, string name, double lat, double lon)
    {
        if (_byOsm.TryGetValue((osmType, osmId), out var site))
            return (site, SiteMatch.Osm);

        if (wikidata is not null && _byWikidata.TryGetValue(wikidata, out site))
            return (site, SiteMatch.Wikidata);

        var key = NameNormalizer.Key(name);
        if (!IsMatchable(key) || !_byName.TryGetValue(key, out var candidates))
            return (null, SiteMatch.None);

        HeritageSite? best = null;
        var bestDistance = double.MaxValue;

        foreach (var c in candidates)
        {
            if (c.Location is null) continue;

            // Two different Wikidata entities are never the same site, whatever the name says.
            if (wikidata is not null && !string.IsNullOrEmpty(c.WikidataId) &&
                !string.Equals(c.WikidataId, wikidata, StringComparison.OrdinalIgnoreCase))
                continue;

            var d = GeoDistance.Meters(lat, lon, c.Location.Y, c.Location.X);
            if (d <= NameMatchRadiusMeters && d < bestDistance)
            {
                best = c;
                bestDistance = d;
            }
        }

        return best is null ? (null, SiteMatch.None) : (best, SiteMatch.NameProximity);
    }
}