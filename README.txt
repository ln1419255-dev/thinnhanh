# ThiNhanh — hình minh họa BỘ ĐỀ 2

Gói chuẩn bị tích hợp gồm 156 hình/đồ thị nguồn, sắp theo 4 sprite sheet; mỗi sheet 5 cột × 8 hàng, mỗi ô 240×180 px.

Mapping uses 1-based exam ordinal and 0-based `questions[]` index (keys like `1:0`). Counts by exam: {'1': 3, '2': 4, '3': 10, '4': 3, '5': 4, '6': 6, '7': 19, '8': 13, '9': 8, '10': 14, '11': 8, '12': 6, '13': 5, '14': 5, '15': 3, '16': 4, '17': 0, '18': 1, '19': 11, '20': 11, '21': 8, '22': 10}.

The figure map only marks questions that have a corresponding visual in the extracted mapping. It does not fabricate figures for unrelated questions. Original question wording and answer data are not edited by this package.

The source sprite atlas was extracted from the provided DOCX. The WEBP assets are downscaled/optimized previews and should be checked at full display size against the source before declaring the page final.

## Integration
1. Put the four `physics_b2_sprite_#_q65.webp` files in the repository root.
2. Load `physics_ch2_bundle2_figures_map.js` immediately after `physics_ch2_bundle2_loader.js` and before the page's `Promise.all` that awaits `CH2_BUNDLE2_READY`.
3. Add the CSS and renderer snippet from `integration_snippet.js.txt`; remove the old `.source-visual-note` placeholder.
4. Test all 22 exams, mobile layout, and dark mode.

This package has not been pushed to GitHub or verified on the live site.
