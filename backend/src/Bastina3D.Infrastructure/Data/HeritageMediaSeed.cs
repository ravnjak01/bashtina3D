using Bastina3D.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Bastina3D.Infrastructure.Data
{
    public static class HeritageMediaSeed
    {
        public static async Task SeedAsync(
            AppDbContext context, CancellationToken ct = default)
        {
            var site = await context.Sites
                .FirstOrDefaultAsync(s => s.Slug == "stari-most", ct);

            if (site is null)
                return;


            site.HeroImageUrl ??=
                "/media/sites/stari-most/images/hero.jpg";

            site.HeroImageAttribution ??=
                "Ramirez";

            site.HeroImageLicense ??=
                "CC BY-SA 4.0";

            if (!await context.Media.AnyAsync(
                m => m.SiteId == site.Id))
            {
                context.Media.AddRange(
                    new SiteMedia
                    {
                        SiteId = site.Id,
                        Url = "/media/sites/stari-most/images/gallery1.jpg",
                        Caption = "Dio starog grada",
                        Attribution = "Berthold Werner",
                        License = "CC BY-SA 4.0",
                        SourceUrl = "https://commons.wikimedia.org/wiki/Special:Redirect/page/157889213",
                        SortOrder = 1
                    }
                );
            }
            //problem sa slikom ne ucitava 

            await context.SaveChangesAsync();
        }
    }
}
