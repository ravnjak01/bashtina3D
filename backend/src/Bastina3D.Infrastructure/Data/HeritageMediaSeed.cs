using Bastina3D.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Bastina3D.Infrastructure.Data
{
    public static class HeritageMediaSeed
    {
        public static async Task SeedMostAsync(AppDbContext context, CancellationToken ct = default)
        {
            var site = await context.Sites.FirstOrDefaultAsync(s => s.Slug == "stari-most", ct);
            if (site is null) return;

            site.HeroImageUrl = "/media/sites/stari-most/hero.jpg";
            site.HeroImageAttribution = "Ramirez";
            site.HeroImageLicense = "CC BY-SA 4.0";

            const string galleryUrl = "/media/sites/stari-most/gallery1.jpg";

            var existing = await context.Media
                .FirstOrDefaultAsync(m => m.SiteId == site.Id && m.SortOrder == 1, ct);

            if (existing is null)
            {
                context.Media.Add(new SiteMedia
                {
                    SiteId = site.Id,
                    Url = galleryUrl,
                    Caption = "Dio starog grada",
                    Attribution = "Berthold Werner",
                    License = "CC BY-SA 4.0",
                    SourceUrl = "https://commons.wikimedia.org/wiki/Special:Redirect/page/157889213",
                    SortOrder = 1
                });
            }
            else
            {
                existing.Url = galleryUrl; // fix stale rows
            }

            await context.SaveChangesAsync(ct);
        }

        public static async Task SeedVijecnicaAsync(AppDbContext context, CancellationToken ct = default)
        {
            var site = await context.Sites.FirstOrDefaultAsync(s => s.Slug == "vijecnica-sarajevo", ct);
            if (site is null) return;

            site.HeroImageUrl = "/media/sites/vijecnica/vijećnica_hero.jpg";
            site.HeroImageAttribution = "Julian Lupyan.";
            site.HeroImageLicense = "CC0 1.0";

            const string galleryUrl = "/media/sites/vijecnica/gallery1.jpg";

            var existing = await context.Media
                .FirstOrDefaultAsync(m => m.SiteId == site.Id && m.SortOrder == 1, ct);

            const string caption = "Unutrašnjost Gradske vijećnice";
            const string attribution = "Fred Romero";
            const string license = "CC0 2.0";
            const string sourceUrl = "https://www.flickr.com/photos/129231073@N06/49127777541/";
            const int sortOrder = 1;

            if (existing is null)
            {
                context.Media.Add(new SiteMedia
                {
                    SiteId = site.Id,
                    Url = galleryUrl,
                    Caption = caption,
                    Attribution = attribution,
                    License = license,
                    SourceUrl = sourceUrl,
                    SortOrder = sortOrder
                });
            }
            else
            {
                existing.Url = galleryUrl;
                existing.Caption = caption;
                existing.Attribution = attribution;
                existing.License = license;
                existing.SourceUrl = sourceUrl;
                existing.SortOrder = sortOrder;
            }

            await context.SaveChangesAsync(ct);
        }
    }
}
