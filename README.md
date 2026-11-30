# Page Image Downloader

A Firefox add-on that saves loaded, visible `<img>` elements from the active page in document order. Files are named `image_001.webp`, `image_002.png`, and so on, using the response image type when available.

## Use

1. Load this directory as a temporary add-on from `about:debugging` or install the signed XPI from AMO.
2. Open the page containing the images.
3. Select the add-on button and choose **Save page images**.
4. Images are saved under the `page-images` folder in the browser's downloads directory.

Only loaded, visible `<img>` elements with HTTP(S) URLs are included. CSS background images and images that have not loaded are not included. The add-on does not download anything until the user presses the button.

## Permissions

- `activeTab` and `scripting`: inspect the active page after the user invokes the add-on.
- `downloads`: save the selected images.
- `<all_urls>` host access: fetch image responses from the page's image hosts so the actual response MIME type (for example `image/webp`) can be used to name the downloaded file. This is broad access and is used only when the user explicitly starts a download.

## AMO submission notes

The extension source and its icon artwork are included here. Before submitting to addons.mozilla.org, validate the package with the current `web-ext lint` and AMO submission workflow. Review the requested host permission and provide the permission explanation above. The manifest references the supplied artwork as SVG; if the AMO listing form requires a raster listing image, export the artwork to the required PNG dimensions and include it in the listing assets.

## License

MIT. See [LICENSE](LICENSE).
