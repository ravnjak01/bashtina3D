using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace Bastina3D.Application.Common;

/// <summary>
/// Name standardisation (display form) + dedupe key (comparison form).
/// Display policy: Name = Latin script, NameLocal = original script when it differs.
/// </summary>
public static partial class NameNormalizer
{
    private static readonly Dictionary<char, string> CyrillicToLatin = new()
    {
        ['а'] = "a",
        ['б'] = "b",
        ['в'] = "v",
        ['г'] = "g",
        ['д'] = "d",
        ['ђ'] = "đ",
        ['е'] = "e",
        ['ж'] = "ž",
        ['з'] = "z",
        ['и'] = "i",
        ['ј'] = "j",
        ['к'] = "k",
        ['л'] = "l",
        ['љ'] = "lj",
        ['м'] = "m",
        ['н'] = "n",
        ['њ'] = "nj",
        ['о'] = "o",
        ['п'] = "p",
        ['р'] = "r",
        ['с'] = "s",
        ['т'] = "t",
        ['ћ'] = "ć",
        ['у'] = "u",
        ['ф'] = "f",
        ['х'] = "h",
        ['ц'] = "c",
        ['ч'] = "č",
        ['џ'] = "dž",
        ['ш'] = "š"
    };

    [GeneratedRegex(@"\s+")]
    private static partial Regex MultiSpace();

    public static bool HasCyrillic(string? s) =>
        s is not null && s.Any(c => c is >= '\u0400' and <= '\u04FF');

    /// <summary>Display name: tidy + Cyrillic→Latin + sane casing. Null if empty.</summary>
    public static string? Clean(string? raw)
    {
        var s = Tidy(raw, latin: true);
        return s is null ? null : FixCase(s);
    }

    /// <summary>Same as Clean but keeps the original script (for NameLocal).</summary>
    public static string? CleanKeepScript(string? raw)
    {
        var s = Tidy(raw, latin: false);
        return s is null ? null : FixCase(s);
    }

    /// <summary>Unicode NFC, strips control/zero-width chars, unifies quotes/dashes, collapses whitespace. No casing changes.</summary>
    public static string? Tidy(string? raw, bool latin)
    {
        if (string.IsNullOrWhiteSpace(raw)) return null;

        var sb = new StringBuilder(raw.Length);
        foreach (var ch in raw.Normalize(NormalizationForm.FormC))
        {
            if (char.IsWhiteSpace(ch)) { sb.Append(' '); continue; }

            var cat = CharUnicodeInfo.GetUnicodeCategory(ch);
            if (cat is UnicodeCategory.Control or UnicodeCategory.Format) continue; // zero-width, soft hyphen...

            sb.Append(ch switch
            {
                '\u2018' or '\u2019' or '\u02BC' => '\'',
                '\u201C' or '\u201D' or '\u201E' => '"',
                '\u2010' or '\u2011' or '\u2012' or '\u2013' or '\u2014' => '-',
                _ => ch
            });
        }

        var s = MultiSpace().Replace(sb.ToString(), " ").Trim(' ', '-', ',', ';', ':');
        if (s.Length == 0) return null;

        return latin ? Transliterate(s) : s;
    }

    public static string Transliterate(string s)
    {
        if (!HasCyrillic(s)) return s;

        var sb = new StringBuilder(s.Length + 4);
        for (var i = 0; i < s.Length; i++)
        {
            var ch = s[i];
            if (!CyrillicToLatin.TryGetValue(char.ToLowerInvariant(ch), out var lat))
            {
                sb.Append(ch);
                continue;
            }

            if (!char.IsUpper(ch)) { sb.Append(lat); continue; }

            // Љ/Њ/Џ: "Lj" normally, "LJ" when surrounded by capitals (ALL CAPS input)
            var shouting = lat.Length > 1 &&
                           ((i + 1 < s.Length && char.IsUpper(s[i + 1])) || (i > 0 && char.IsUpper(s[i - 1])));
            sb.Append(shouting ? lat.ToUpperInvariant() : char.ToUpperInvariant(lat[0]) + lat[1..]);
        }
        return sb.ToString();
    }

    /// <summary>
    /// Only touches names that are ALL CAPS (→ Title Case) or all lower (→ first letter up).
    /// Mixed case like "Stari most" is left alone - Bosnian convention keeps generic words lowercase.
    /// </summary>
    private static string FixCase(string s)
    {
        var letters = s.Where(char.IsLetter).ToArray();
        if (letters.Length < 4) return s;

        if (letters.All(char.IsUpper))
            return CultureInfo.InvariantCulture.TextInfo.ToTitleCase(s.ToLowerInvariant());

        if (letters.All(char.IsLower))
            return char.ToUpperInvariant(s[0]) + s[1..];

        return s;
    }

    /// <summary>
    /// Comparison key: Latin, lowercase, diacritics folded (đ→dj, č/ć→c, š→s, ž→z, dž→dz), letters+digits only.
    /// "Đurđevića tabija" == "ЂУРЂЕВИЋА ТАБИЈА" == "Djurdjevica Tabija".
    /// </summary>
    public static string Key(string? name)
    {
        if (string.IsNullOrWhiteSpace(name)) return string.Empty;

        var s = Transliterate(name).ToLowerInvariant().Replace("đ", "dj");
        var sb = new StringBuilder(s.Length);
        foreach (var ch in s.Normalize(NormalizationForm.FormD))
        {
            if (CharUnicodeInfo.GetUnicodeCategory(ch) == UnicodeCategory.NonSpacingMark) continue;
            if (char.IsLetterOrDigit(ch)) sb.Append(ch);
        }
        return sb.ToString();
    }

    public static string? Limit(string? value, int maxLength) =>
        string.IsNullOrEmpty(value) || value.Length <= maxLength ? value : value[..maxLength];
}