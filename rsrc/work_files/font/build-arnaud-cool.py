"""Build the revised webfont from the original TrueType and Illustrator sources.

Requires fonttools[woff], pypdf and skia-pathops. Run from any directory.
"""
import argparse
from collections import defaultdict
from pathlib import Path

import pathops
from fontTools import agl
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont
from pypdf import PdfReader


FONT_ROOT = Path(__file__).resolve().parent
GRID_ROWS = {
    "font-attempt": ('!"\',.:', ';?ABCD', 'EFGHIJKL', 'MNOPQRST', 'UVWXYZab', 'cdefghij', 'klmnopqr', 'stuvwxyz'),
    "font-attempt-2": ('«»ÀÂÇÈ', 'ÉÊËÎÒÔ', 'ÖÙàâçèéê', 'ëîòôöù'),
}
# Vertical positions use the existing glyphs' baseline, about 100 units above y=0.
RECOVERED = {"'": 430, '«': 116, 'À': 80, 'Ç': -80, 'È': 83,
             'Ê': 83, 'Î': 94, 'Ò': 94, 'Ô': 82, 'Ù': 90, 'ê': 104}
# Each stroke has its own width. The paths follow the same coordinates as the font.
STROKES = {
    '0': [(76, 'M244 633 C146 636 106 544 102 383 C98 218 150 146 241 147 C330 148 383 232 387 388 C390 540 348 624 244 633Z')],
    '1': [(74, 'M90 495 C142 527 183 579 219 625 C206 464 202 299 208 143'),
          (68, 'M103 140 C182 148 253 149 313 142')],
    '2': [(75, 'M102 520 C114 598 180 639 255 630 C339 622 370 556 342 482 C310 393 197 304 101 157 C186 149 278 154 359 151')],
    '3': [(77, 'M106 579 C168 649 317 649 343 553 C360 483 301 435 229 410 C332 399 374 344 367 264 C357 154 223 106 117 175')],
    '4': [(73, 'M274 626 C228 534 172 444 98 354 C184 342 290 349 411 357'),
          (76, 'M327 575 C319 428 320 272 324 142')],
    '5': [(74, 'M345 621 C271 629 202 628 129 620 L116 405 C187 443 302 447 344 366 C385 287 346 194 269 161 C220 139 164 146 114 170')],
    '6': [(75, 'M323 600 C227 671 134 563 108 430 C87 327 93 230 155 176 C214 125 310 145 347 208 C387 277 361 365 298 393 C221 428 132 385 102 320')],
    '7': [(75, 'M90 615 C185 624 272 621 369 624 C286 449 228 301 190 142'),
          (62, 'M156 413 C215 420 271 420 326 418')],
    '8': [(74, 'M249 629 C168 627 119 573 134 509 C146 446 234 409 288 375 C387 313 402 223 340 173 C294 137 202 134 153 167 C85 213 89 289 139 341 C185 391 277 423 324 475 C388 545 348 637 249 629Z')],
    '9': [(75, 'M367 464 C335 400 258 377 183 407 C106 439 93 525 148 585 C202 647 298 634 340 571 C407 472 376 255 287 158 C253 123 188 121 150 145')],
    '#': [(64, 'M199 630 C173 490 153 318 128 151 M389 612 C357 461 337 310 310 144'),
          (60, 'M95 476 C214 482 326 487 458 481 M78 313 C196 317 332 322 429 314')],
    '$': [(72, 'M336 557 C261 610 144 589 125 518 C101 418 248 403 310 347 C390 274 327 179 223 174 C174 172 128 186 100 211'),
          (58, 'M233 658 C229 461 214 273 211 109')],
    '%': [(65, 'M119 163 C239 315 352 467 483 626'),
          (62, 'M157 626 C72 639 68 496 133 486 C220 470 238 609 157 626Z M478 299 C397 310 380 171 448 156 C528 139 555 282 478 299Z')],
    '&': [(72, 'M421 155 C327 235 238 339 165 451 C121 519 134 607 204 624 C263 637 318 585 285 521 C238 430 102 376 100 267 C98 190 168 143 249 155 C327 166 380 237 408 306')],
    '(': [(68, 'M204 711 C91 593 75 340 165 149')],
    ')': [(68, 'M92 707 C205 578 219 330 120 142')],
    '*': [(59, 'M198 644 C194 568 198 491 190 420 M85 597 C159 557 225 512 295 468 M89 465 C158 515 220 555 297 594')],
    '+': [(68, 'M226 553 C223 475 224 367 222 276 M88 414 C180 422 278 418 363 420')],
    '-': [(64, 'M85 356 C153 363 219 359 277 362')],
    '/': [(68, 'M90 112 C152 278 238 514 312 674')],
    '<': [(69, 'M325 550 C248 497 174 451 103 401 C176 350 253 300 320 253')],
    '=': [(63, 'M89 468 C178 477 273 470 360 476 M95 341 C176 344 275 341 359 346')],
    '>': [(69, 'M97 542 C172 496 239 447 312 399 C241 343 168 304 101 253')],
    '@': [(64, 'M505 214 C433 146 282 140 191 191 C65 261 63 458 165 557 C266 655 449 627 515 513 C575 410 542 292 470 290 C424 288 411 321 418 381 L435 480'),
          (64, 'M424 452 C391 492 321 506 279 463 C229 411 236 332 279 313 C333 284 396 331 415 393')],
    '[': [(66, 'M205 695 C161 691 121 693 87 686 L91 139 C131 140 173 143 211 138')],
    '\\': [(68, 'M91 670 C151 490 242 278 316 117')],
    ']': [(66, 'M85 694 C131 693 175 698 206 691 L197 142 C158 140 122 136 75 140')],
    '^': [(68, 'M92 483 C147 544 191 617 224 661 C260 598 306 546 364 489')],
    '_': [(64, 'M86 37 C177 47 272 42 368 45')],
    '`': [(63, 'M88 684 C110 657 131 633 161 610')],
    '{': [(64, 'M227 699 C144 705 153 611 155 554 C158 487 133 443 87 423 C142 408 150 363 152 302 C153 226 141 148 224 142')],
    '|': [(66, 'M86 692 C83 509 89 302 85 133')],
    '}': [(64, 'M89 699 C172 703 165 613 164 553 C161 489 185 444 231 425 C174 406 167 365 170 300 C172 226 176 150 94 141')],
    '~': [(63, 'M88 391 C139 461 180 460 237 420 C293 382 333 382 376 440')],
    '°': [(56, 'M151 683 C107 688 89 642 96 614 C104 580 139 562 170 572 C207 583 211 622 198 650 C188 673 172 683 151 683Z')],
    '€': [(72, 'M407 578 C351 646 237 645 166 566 C82 468 102 265 183 189 C247 129 352 139 403 182'),
          (58, 'M85 458 C171 458 255 464 346 466 M92 345 C175 350 251 352 330 354')],
    '£': [(72, 'M354 575 C291 663 150 630 142 531 C139 475 173 425 170 349 C167 256 136 194 98 151 C189 170 280 157 377 169'),
          (61, 'M84 365 C166 373 240 361 309 368')],
    '×': [(67, 'M99 538 C181 443 269 359 356 265 M355 531 C269 438 184 354 96 263')],
    '÷': [(63, 'M90 405 C185 411 271 408 361 414'),
          (88, 'M226 538 L227 539 M224 280 L225 281')],
    '–': [(64, 'M85 357 C189 362 294 357 405 362')],
    '—': [(64, 'M85 358 C253 364 416 355 588 362')],
    '−': [(63, 'M90 406 C177 414 273 407 360 413')],
    '…': [(106, 'M105 163 L106 164 M259 165 L260 164 M417 160 L418 161')],
    'æ': [(73, 'M295 435 C261 505 131 501 101 411 C64 299 121 164 218 163 C261 163 293 189 309 241 M306 330 C395 316 479 325 565 345 C583 433 524 500 448 497 C353 490 307 419 307 328 C306 223 382 151 479 166 C523 173 553 192 576 218')],
    'œ': [(73, 'M221 497 C137 501 89 427 89 331 C87 228 145 159 228 163 C305 168 350 233 348 331 C346 422 305 486 221 497Z M348 326 C421 321 496 326 573 343 C584 436 525 501 451 495 C385 490 350 419 348 326 C343 222 410 150 500 164 C540 170 569 190 591 213')],
    'Æ': [(80, 'M90 156 C159 356 253 510 380 623 M173 340 C245 348 309 350 382 348 M387 624 C469 623 551 635 638 628 M384 623 C379 469 380 299 391 148 C478 143 564 145 655 152 M386 367 C466 372 537 373 595 371')],
    'Œ': [(79, 'M284 625 C164 628 98 516 97 384 C93 241 165 143 285 146 C398 150 459 243 460 386 C459 521 400 618 284 625Z M458 625 C539 623 629 634 714 627 M458 625 C455 468 460 295 463 146 C548 145 634 147 723 154 M460 370 C530 374 608 374 671 371')],
}


def recover_paths(folder):
    """Read the vector layer of the AI files, whose PDF grid matches the scans."""
    glyphs = {}
    for page_name, rows in GRID_ROWS.items():
        page = PdfReader(folder / f'{page_name}.ai').pages[0]
        cells = defaultdict(list)
        for values, operator in page.get_contents().operations:
            if operator == b'cm':
                a, b, c, d, e, f = map(float, values)
            elif operator in (b'm', b'l', b'c'):
                if operator == b'm':
                    outline = pathops.Path()
                    pen = outline.getPen()
                coordinates = [(a*x+c*y+e, b*x+d*y+f) for x,y in zip(
                    map(float, values[::2]), map(float, values[1::2]))]
                getattr(pen, {b'm': 'moveTo', b'l': 'lineTo', b'c': 'curveTo'}[operator])(*coordinates)
            elif operator == b'f':
                pen.closePath()
                left, bottom, right, top = outline.bounds
                column = int(((left+right)/2 - 12)/70)
                row = int((795 - (bottom+top)/2)/93)
                cells[rows[row][column]].append(outline)
        glyphs.update(cells)
    return glyphs


def union(paths):
    result, *remaining = paths
    result = pathops.simplify(result, clockwise=True)
    for path in remaining:
        result = pathops.op(result, path, pathops.PathOp.UNION, clockwise=True)
    return result


def strokes(segments):
    paths = []
    for width, data in segments:
        path = pathops.Path()
        parse_path(data, path.getPen())
        path.stroke(width, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
        path.convertConicsToQuads(0.25)
        paths.append(path)
    return union(paths)


def make_font(folder, original, destination):
    with TTFont(original, recalcTimestamp=False) as font:
        drawings = recover_paths(folder)
        glyf = font['glyf']
        metrics = font['hmtx']
        cmap = font.getBestCmap()

        def add(char, draw, advance):
            name = agl.UV2AGL.get(ord(char), f'uni{ord(char):04X}')
            if name in glyf:
                raise ValueError(f'Glyph already exists: {name}')
            pen = TTGlyphPen(glyf)
            draw(Cu2QuPen(pen, max_err=0.65, reverse_direction=False))
            glyph = pen.glyph()
            glyph.recalcBounds(glyf)
            metrics[name] = (round(advance), getattr(glyph, 'xMin', 0))
            glyf[name] = glyph
            for table in font['cmap'].tables:
                if table.isUnicode():
                    table.cmap[ord(char)] = name

        def fit(char, outline, bottom, scale=1, left=52, right=52):
            x_min, y_min, x_max, _ = outline.bounds
            transform = (scale, 0, 0, scale, left-x_min*scale, bottom-y_min*scale)
            add(char, lambda pen: outline.draw(TransformPen(pen, transform)),
                left + (x_max-x_min)*scale + right)

        for char, bottom in RECOVERED.items():
            fit(char, union(drawings[char]), bottom, scale=14.48,
                left=43 if char == "'" else 52, right=44 if char == "'" else 52)
        for char, segments in STROKES.items():
            outline = strokes(segments)
            fit(char, outline, outline.bounds[1],
                left=42 if char.isdecimal() else 50, right=45 if char.isdecimal() else 50)

        def component_path(char):
            path = pathops.Path()
            font.getGlyphSet()[cmap[ord(char)]].draw(path.getPen(glyphSet=font.getGlyphSet()))
            return path

        def cast(path, transform):
            copy = pathops.Path()
            path.draw(TransformPen(copy.getPen(), transform))
            return copy

        # The curved apostrophe echoes the comma already drawn in the font.
        comma = component_path(',')
        reversed_comma = cast(comma, (-1, 0, 0, -1, 0, 0))
        for char, path in [('’', comma), ('‘', reversed_comma)]:
            fit(char, path, 444, scale=1.02, left=42, right=43)
        for char, path, bottom in (
            ('“', reversed_comma, 444),
            ('”', comma, 444),
            ('„', comma, -48),
        ):
            pair = union([path, cast(path, (1, 0, 0, 1, 126, 8))])
            fit(char, pair, bottom, left=45, right=48)

        dot = component_path('.')
        fit('·', dot, 309, scale=.85)
        fit('•', dot, 282, scale=1.35)
        hyphen = component_path('-')
        fit('‑', hyphen, hyphen.bounds[1])

        stem = union([drawings['i'][0]])
        fit('ı', stem, 111, scale=14.48)

        # Accents are cut from the original brush strokes and centered over the base.
        acute = union([drawings['é'][1]])
        circumflex = union([drawings['â'][2]])
        diaeresis = union(drawings['ë'][1:])
        for char, base, accent, center, gap in (
            ('Á','A',acute,.49,39), ('Í','I',acute,.47,34), ('Ó','O',acute,.50,41),
            ('Ú','U',acute,.50,34), ('á','a',acute,.49,46), ('í','ı',acute,.54,44),
            ('ó','o',acute,.49,41), ('ú','u',acute,.50,43),
            ('Û','U',circumflex,.51,35), ('û','u',circumflex,.51,38),
            ('Ä','A',diaeresis,.50,42), ('Ï','I',diaeresis,.50,43), ('Ü','U',diaeresis,.49,35),
            ('Ÿ','Y',diaeresis,.50,35), ('ä','a',diaeresis,.49,38),
            ('ï','ı',diaeresis,.52,42), ('ü','u',diaeresis,.49,37), ('ÿ','y',diaeresis,.50,36),
        ):
            if base == 'I':
                base_outline = union([drawings['I'][0]])
                left, bottom, _, _ = base_outline.bounds
                base_outline = cast(base_outline, (14.48, 0, 0, 14.48, 54-left*14.48, 103-bottom*14.48))
            else:
                base_outline = component_path(base)
            a, b, c, d = base_outline.bounds
            if d > 710:
                factor = (700 - b)/(d - b)
                base_outline = cast(base_outline, (1, 0, 0, factor, 0, b*(1-factor)))
                a, b, c, d = base_outline.bounds
            left, bottom, right, top = accent.bounds
            scale = min(14.48, (866 - d - gap)/(top-bottom))
            accent_center = (left+right)/2*scale
            accent_path = cast(accent, (scale, 0, 0, scale, a+(c-a)*center-accent_center, d+gap-bottom*scale))
            composed = union([base_outline, accent_path])
            fit(char, composed, composed.bounds[1])

        zero_advance, _ = metrics[cmap[ord('0')]]
        for char, advance in {'\u2009': 175, '\u202f': 175, '\u2007': zero_advance}.items():
            add(char, lambda pen: None, advance)

        # Keep the original lowercase-shaped capitals and lift the shortest
        # ones toward the other capital heights. Leave descenders in place.
        for letters, scale in (
            ('AÀÁÂÄCEÈÉÊË', 1.22),
            ('Ç', 1.16),
            ('GOÒÓÔÖP', 1.09),
        ):
            for letter in letters:
                glyph = glyf[cmap[ord(letter)]]
                effective_scale = min(scale, 820 / (glyph.yMax - 100))
                for index, (x, y) in enumerate(glyph.coordinates):
                    glyph.coordinates[index] = (x, y + round(max(0, y - 100) * (effective_scale - 1)))
                glyph.recalcBounds(glyf)

        font.setGlyphOrder(glyf.glyphOrder)
        font['head'].fontRevision = 1.003
        for record in font['name'].names:
            if record.nameID == 5:
                record.string = 'Version 001.003'
        font['OS/2'].usWinAscent = max(
            glyph.yMax for glyph in glyf.glyphs.values() if hasattr(glyph, 'yMax')
        )
        font['OS/2'].recalcUnicodeRanges(font)
        font['OS/2'].recalcCodePageRanges(font)
        font.flavor = 'woff2'
        font.save(destination)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--artwork', type=Path, default=FONT_ROOT)
    parser.add_argument('--original', type=Path, default=FONT_ROOT / '../../fonts/arnaud-cool.ttf')
    parser.add_argument('--output', type=Path, default=FONT_ROOT / '../../fonts/arnaud-cool-revised.woff2')
    args = parser.parse_args()
    make_font(args.artwork, args.original, args.output)
