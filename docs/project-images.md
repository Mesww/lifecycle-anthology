# Project screenshot maintenance

Project screenshots are managed in `src/data/projects.ts`. The order of each
project's `screenshots` array is the display order in its gallery. Production
arrays are empty until approved screenshots are available.

## Add a screenshot

1. Confirm the image is approved for public use. These projects may contain
   internal organizational information; never publish credentials, internal
   addresses or hostnames, ticket contents, personal information, facial
   recognition data, or other confidential operational details. Do not place
   confidential images in `public/`, even when no project currently references
   them.
2. Optimize and prepare the image for web delivery. Prefer a suitably sized
   WebP or AVIF image while retaining enough detail to inspect the interface.
3. Save it under `public/projects/<slug>/`, for example
   `public/projects/flowcast/overview.webp`.
4. Add an entry to the matching project's `screenshots` array:

   ```ts
   screenshots: [
     {
       src: '/projects/flowcast/overview.webp',
       alt: 'หน้ารวมข้อมูลการทำงานของ Flowcast',
       caption: 'หน้ารวมข้อมูลการทำงาน',
     },
   ],
   ```

   Write concise, meaningful Thai alt text that describes what the image shows.
   `caption` is optional and can provide additional context. Keep both free of
   private information.

## Reorder or remove screenshots

Move entries within the array to change gallery order. To remove an image,
remove its entry and delete the corresponding file if it is no longer used by
another project. An empty array is supported and does not display gallery
controls.

Keep screenshot files and data entries in sync. Do not add mock, generated, or
synthetic images as if they were actual project screenshots.

## Edit a case study

In the same project record, keep the stable `id` and URL `slug`. The card and
dialog share the description, version, year and technologies. Edit `category`,
`problem`, `solution` and `value` for the detail view. Describe expected benefits
in Thai and reserve measured outcomes for verified evidence.

Run `npm run build` followed by `npm run preview`. Visit
`/?project=flowcast#work` on the preview server, substituting the relevant
slug. Check the preview and expanded view at phone and desktop widths. Verify
the image order, readable captions and absence of sensitive details before
opening a pull request.
