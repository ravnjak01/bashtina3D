using System.Globalization;
using System.Text.RegularExpressions;

namespace Bastina3D.Application.Common;

/// <summary>
/// Resolves free-text municipality values to ONE canonical spelling.
/// Seeded from what is already in the DB (most frequent / diacritic-correct variant wins),
/// then grows as new values arrive. Add explicit aliases for real renames, e.g.
/// catalog.AddAlias("Srpsko Sarajevo", "Istočno Sarajevo").
/// </summary>
public sealed partial class MunicipalityCatalog
{
    [GeneratedRegex(@"^(?:gradska\s+op[ćc]ina|gradska\s+op[šs]tina|op[ćc]ina|op[šs]tina|grad|city\s+of|town\s+of|municipality\s+of)\s+",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex Prefix();

    [GeneratedRegex(@"\s+(?:municipality|op[ćc]ina|op[šs]tina)$",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex Suffix();

    private readonly Dictionary<string, string> _canonicalByKey = new(StringComparer.Ordinal);
    private readonly Dictionary<string, string> _aliasKeyToCanonical = new(StringComparer.Ordinal);

    public MunicipalityCatalog(IEnumerable<string?> existingValues)
    {
        var groups = existingValues
            .Select(Normalize)
            .Where(v => v is not null)
            .GroupBy(v => NameNormalizer.Key(v));

        foreach (var g in groups)
        {
            _canonicalByKey[g.Key] = g
                .GroupBy(v => v!)
                .OrderByDescending(x => HasDiacritics(x.Key))
                .ThenByDescending(x => x.Count())
                .First().Key;
        }
    }

    public void AddAlias(string variant, string canonical) =>
        _aliasKeyToCanonical[NameNormalizer.Key(variant)] = Normalize(canonical) ?? canonical;

    public string? Resolve(string? raw, int maxLength)
    {
        var n = Normalize(raw);
        if (n is null) return null;

        var key = NameNormalizer.Key(n);
        if (_aliasKeyToCanonical.TryGetValue(key, out var aliased))
        {
            n = aliased;
            key = NameNormalizer.Key(n);
        }

        if (!_canonicalByKey.TryGetValue(key, out var canon))
        {
            canon = n;
            _canonicalByKey[key] = canon;
        }
        else if (HasDiacritics(n) && !HasDiacritics(canon))
        {
            canon = n; // upgrade "Citluk" -> "Čitluk"
            _canonicalByKey[key] = canon;
        }

        return NameNormalizer.Limit(canon, maxLength);
    }

    private static bool HasDiacritics(string s) => s.Any(c => c > 127);

    private static string? Normalize(string? raw)
    {
        var s = NameNormalizer.Tidy(raw, latin: true);
        if (s is null) return null;

        var comma = s.IndexOf(',');
        if (comma > 0) s = s[..comma];

        s = Suffix().Replace(Prefix().Replace(s.Trim(), ""), "").Trim();
        if (s.Length == 0) return null;

        if (s == s.ToLowerInvariant() || s == s.ToUpperInvariant())
            s = CultureInfo.InvariantCulture.TextInfo.ToTitleCase(s.ToLowerInvariant());

        return s;
    }
}