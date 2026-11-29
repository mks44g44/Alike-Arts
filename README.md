<div align="center">

<img src="docs/icon.png" width="120" alt="Alike Arts icon">

# Alike Arts

**A drawing, comic and animation studio by Alike.**
Simple enough for your first sketch. Deep enough for a full comic or a finished animation.

![Version](https://img.shields.io/badge/version-1.6.0-5b8cff)
![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-0078d4)
![macOS](https://img.shields.io/badge/macOS-12%2B-555555)
![Linux](https://img.shields.io/badge/Linux-x64%20%7C%20arm64-f0a500)

![Alike Arts painting workspace](docs/screenshots/painting.png)

</div>

---

## Contents

- [What it is](#what-it-is)
- [Highlights](#highlights)
- [Download](#download)
- [Installing](#installing)
- [Getting started](#getting-started)
- [The three workspaces](#the-three-workspaces)
- [Tools](#tools)
- [Brushes](#brushes)
- [Color](#color)
- [Layers](#layers)
- [Selections](#selections)
- [Fill and gradients](#fill-and-gradients)
- [Shapes, symmetry and rulers](#shapes-symmetry-and-rulers)
- [Text and fonts](#text-and-fonts)
- [Vector layers](#vector-layers)
- [Filters and effects](#filters-and-effects)
- [Making comics](#making-comics)
- [Animation](#animation)
- [Files: opening, saving and exporting](#files-opening-saving-and-exporting)
- [Undo and recovery](#undo-and-recovery)
- [Options](#options)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Tutorials](#tutorials)
- [Building from source](#building-from-source)
- [Project layout](#project-layout)
- [Version history](#version-history)
- [Credits and licenses](#credits-and-licenses)

---

## What it is

Alike Arts is a 2D art program for Windows, macOS and Linux. It brings painting, inking, comic pages and animation together in one place:

- **Paint and draw** with 212 brushes, from pencils and inks to watercolor, oil, pastel, pixel art and effect brushes.
- **Make comics** with panel layouts, speech balloons, screentone, speed lines and vertical text.
- **Animate** frame by frame with onion skin, or move things with keyframes, bones and a camera, then add sound.
- **Open and save almost any picture format**, including Photoshop files with their layers.

Everything works offline. Your projects are saved as `.alike` files that keep every layer, frame and bone, and they move freely between Windows, Mac and Linux.

---

## Highlights

| | |
|---|---|
| **212 brushes** in 19 families | Pen, pencil, marker, ink, airbrush, watercolor, oil and acrylic, pastel, manga tones, hair, nature, light effects, patterns, calligraphy, pixel art and more |
| **561 built-in fonts** | Plus every font installed on your computer |
| **356 color sets** | Skin tones, nature, art styles, comics, retro screens, color harmonies and more |
| **17 layer blend modes** | Masks, clipping, transparency lock and reference layers |
| **Vector layers** | Lines stay editable after you draw them |
| **30 filters** | Color adjustments, blurs, glow, halftone, speed lines, focus lines and more |
| **Comic tools** | Page sizes, 8 panel layouts, balloons, screentone and lettering |
| **Animation** | Timeline, onion skin, keyframes with 9 kinds of motion, bones, camera and sound |
| **Unlimited undo** | Even for deleted and merged layers |
| **14 formats to save, 15 to open** | PNG, JPEG, WebP, GIF, TIFF, PSD, OpenRaster, SVG, PDF and more |
| **Any canvas size** | From 144p up to 16K, paper and screen presets, or any custom size |
| **20 built-in tutorials** | With an on-screen guide that walks you through each step |

---

## Download

Download the version for your computer from the **Releases** page.

### Windows (10 and 11, 64-bit)

| File | What it is |
|---|---|
| `Alike Arts Setup 1.6.0.exe` | Installer. Adds Start menu and desktop shortcuts, opens `.alike` files with a double-click, and adds Alike Arts to **Open with** for pictures. |
| `Alike Arts Portable 1.6.0.exe` | Runs without installing. Good for a USB stick. |

### macOS (12 Monterey or newer)

| File | For |
|---|---|
| `Alike Arts 1.6.0 Mac arm64.zip` | Macs with Apple chips (M1 and newer) |
| `Alike Arts 1.6.0 Mac x64.zip` | Macs with Intel processors |

Not sure which Mac you have? Open the Apple menu > **About This Mac**. If it says **Chip: Apple**, use arm64.

### Linux (64-bit)

| Kind | x64 (Intel and AMD) | arm64 (Raspberry Pi 4/5, ARM laptops) |
|---|---|---|
| Installer for Debian, Ubuntu, Mint, Pop!_OS, Raspberry Pi OS | `alike-arts_1.6.0_amd64.deb` | `alike-arts_1.6.0_arm64.deb` |
| AppImage, runs without installing | `Alike-Arts-1.6.0-x86_64.AppImage` | `Alike-Arts-1.6.0-arm64.AppImage` |
| Plain folder | `Alike-Arts-1.6.0-x64.tar.xz` | `Alike-Arts-1.6.0-arm64.tar.xz` |

Not sure which one? Run `uname -m` in a terminal. `x86_64` means x64, `aarch64` means arm64.

---

## Installing

### Windows

Run the Setup file and follow the steps. To remove it later, use **Settings > Apps**.

The first time you run it, Windows may show **"Windows protected your PC"** because the program is not yet signed with a company certificate. Click **More info**, then **Run anyway**.

### macOS

1. Double-click the zip, then drag **Alike Arts** into **Applications**.
2. The first time you open it, the Mac may say it cannot check the app for malware, because the app is not yet registered with Apple. Click **Done**.
3. Open **System Settings > Privacy & Security**, scroll down and click **Open Anyway** next to Alike Arts. You only do this once.

On a Mac, use the Command key **⌘** wherever this guide says **Ctrl**. The menus show ⌘, ⇧ and ⌥ automatically.

### Linux

**.deb package:** double-click it, or run:

```sh
sudo apt install ./alike-arts_1.6.0_amd64.deb
```

Alike Arts appears in your app menu and opens `.alike` projects and pictures.

**AppImage:** make it runnable, then start it:

```sh
chmod +x Alike-Arts-1.6.0-x86_64.AppImage
./Alike-Arts-1.6.0-x86_64.AppImage
```

Some systems need the `libfuse2` package first.

**tar.xz:** unpack it anywhere and run `alike-arts` inside the folder.

---

## Getting started

<img src="docs/screenshots/start-screen.png" alt="Start screen" width="100%">

The start screen has everything you need to begin:

| Button | What it does |
|---|---|
| **New drawing** | Choose **Draw**, **Comic** or **Animation**, then pick a size |
| **Open old drawings** | Your recent files and the recovery copy of your last session |
| **Options** | Change how the app looks and works |
| **Tutorials** | 20 short lessons for beginners |
| **Update notes** | What changed in each version |
| **Exit** | Close the app |

### Picking a size

<img src="docs/screenshots/new-drawing.png" alt="Choosing a comic page size" width="100%">

Each kind of drawing offers its own set of sizes:

- **Draw:** every screen size from **144p to 16K** (240p, 360p, 480p, 720p, 1080p, 1440p, 4K, 5K, 6K, 8K, 10K, 12K and 16K), squares, paper sizes at 300 dpi (A5 to A2, US Letter, postcards, posters), social media sizes (posts, stories, thumbnails, banners, wallpapers, profile pictures) and pixel art sizes (32 × 32 to 256 × 256).
- **Comic:** manga B5 and A5, US comic pages and A4 albums at 300 or 600 dpi, double-page spreads, Webtoon panels and strips, and 4-panel strips.
- **Animation:** screen sizes, cinema sizes (DCI 2K, 4K and 8K, Cinemascope, classic 4:3) and small looping sizes.

You can also type **any custom resolution**, turn the page to landscape or portrait, and choose the paper color or transparent paper. The window shows how much memory each layer will use before you create it.

---

## The three workspaces

The buttons at the top right switch between three workspaces. Each one shows only the tools that job needs.

| Workspace | For |
|---|---|
| **Draw** | Painting, sketching and illustration |
| **Comic** | Adds speech balloons and comic panel tools |
| **Animate** | Adds the timeline, bones and camera |

You can switch at any time without losing anything.

---

## Tools

The tool strip runs down the left side. Every tool shows a short hint under its settings and a one-line tip at the bottom of the window.

| Tool | Key | What it does |
|---|---|---|
| Move and transform | `V` | Moves, resizes and rotates a layer or selection. Also records keyframes in animation. |
| Select an area | `M` / `L` | Box, oval or freehand lasso selections. **Move Selected Object** lifts the selection so you can drag it. |
| Auto select | `W` | Selects all touching pixels of one color |
| Brush | `B` | Paints with the chosen brush |
| Eraser | `E` | Its own set of erasers, soft and hard |
| Blend and smudge | `N` | Smudge, blend and blur paint |
| Fill | `G` | Pours color into closed shapes |
| Gradient | `D` | Smooth color blends, with ready-made gradients |
| Shapes and lines | `U` | Line, box, oval, polygon and path, drawn with your brush |
| Select lines | `O` | Picks lines on a vector layer to move, recolor or thicken |
| Edit line points | `A` | Reshapes vector lines point by point |
| Text | `T` | Editable text with any font |
| Speech balloon | | Comic balloons with tails (Comic workspace) |
| Comic panel | | Draws panel frames (Comic workspace) |
| Symmetry and rulers | `Y` | Mirror strokes, perspective guides and rulers |
| Bones | `P` | Builds and poses skeletons (Animate workspace) |
| Camera | `C` | Moves, zooms and tilts the camera (Animate workspace) |
| Pick a color | `I` or right-click | Takes a color from the canvas |
| Pan | `H` or hold `Space` | Moves the view |
| Zoom | `Z` | Zooms the view |
| Rotate the view | `R` | Turns the canvas like a sheet of paper |

---

## Brushes

Alike Arts comes with **212 brushes in 19 families**:

| Family | Count | Examples |
|---|---|---|
| Pen | 25 | G-pen, Mapping pen, Technical pen, Fineliner, Brush pen, Fountain pen, Glow pen |
| Pencil | 13 | Real pencil, Mechanical pencil, 2H, 6B graphite, Colored pencil, Crayon, Conté stick |
| Marker | 9 | Alcohol marker, Highlighter, Chisel marker, Paint marker |
| Ink | 8 | Sumi brush, Wet ink, Bleeding ink, Ink wash, Stipple |
| Airbrush | 8 | Soft and hard airbrush, Highlight glow, Spray, Fine mist |
| Watercolor | 10 | Round and flat watercolor, Wet wash, Wet bleed, Gradation wash, Splash |
| Oil and acrylic | 12 | Oil round, Thick paint, Gouache, Palette knife, Fan brush, Impasto dab |
| Pastel and chalk | 8 | Soft pastel, Oil pastel, Blackboard chalk, Charcoal |
| Effects | 26 | Sparkle, Stars, Bubbles, Snowflakes, Rain, Sakura petals, Clouds, Smoke, Fire, Confetti |
| Manga | 12 | Beta fill pen, Speed line pen, Tone dots, Tone lines, Cross hatching, Kakeami mesh |
| Sketch | 10 | Blue and red pencil sketch, Gesture pencil, Construction line, Storyboard gray |
| Hair and fur | 10 | Hair strands, Eyelash, Whiskers, Short and long fur, Feathers |
| Nature | 12 | Tree leaves, Flowers, Tall grass, Rocks, Water ripples, Night sky stars |
| Light and magic | 11 | Light beam, Bokeh, Magic dust, Lightning, Neon line, Aurora |
| Pattern | 13 | Scales, Bricks, Swirls, Waves, Music notes, Polka dots |
| Calligraphy | 10 | Broad nib, Copperplate, Brush lettering, Ruling pen, Graffiti cap |
| Pixel | 3 | Pixel 1px, Pixel pen, Dither brush |
| Eraser | 7 | Hard, Soft, Kneaded, Block, Textured and Pixel eraser |
| Blend | 5 | Smudge, Finger tip, Soft blend, Strong smear, Blur |

### Brush settings

Four sliders control any brush:

- **Size**: also changed with `[` and `]` while you draw.
- **Opacity**: how see-through the whole stroke is.
- **Flow**: how much paint each dab puts down. Low flow builds up slowly.
- **Smoothing**: steadies a shaky hand for clean inking.

Three tick boxes make brushes precise:

- **Pixel Perfect**: colors only the single pixel under the pointer, with no soft edges or extra pixels. Made for pixel art.
- **Square Brush**: square tip instead of round.
- **Perfect Diameter**: locks the brush to whole pixels, so the pointer shows exactly which pixels will be painted.

**More settings** opens everything else: spacing, angle, scatter, size and opacity jitter, random hue and brightness, paper texture, color mixing, and how pen pressure changes size and flow.

### Your own brushes

- **Undo my changes** puts a brush back the way it came.
- **Save as my brush** keeps your version in the **My brushes** family.
- **Make a brush from my drawing** turns any shape you draw into a stamp brush.
- **File > Add Photoshop brushes (.abr)** imports Photoshop brush sets.

### Pen tablets and mice

Pressing harder with a pen draws thicker lines. With a mouse, line weight can follow your speed instead. Pen pressure feel can be adjusted in Options, and an eraser on the back of the pen works automatically.

---

## Color

The **Color** box at the top right is always visible:

- Drag in the big square for lightness and strength, and use the rainbow bar for the hue.
- Type a hex code directly.
- The two small squares are the **drawing color** and **background color**. Press `X` to swap them.
- Hold `Alt` and click, or right-click with any tool, to pick a color from the picture.

### Color sets

**356 color sets in 19 groups:** Essentials; Skin, hair and eyes; Nature; Sky and weather; Seasons and holidays; Places; Food and drink; Art styles; Moods and eras; Materials; Comics and manga; Retro screens and pixel art; Tints and shades; Color wheels; and Analogous, Complementary, Split complementary, Triadic and Tetradic harmonies.

Search by name to find a set. **My colors** keeps colors you save, and **Recent** remembers the colors you painted with.

---

## Layers

Layers work like stacked clear sheets: the sketch, the ink and the color never damage each other.

- **Layer types:** paint layers, vector layers and text layers.
- **Opacity**, **show and hide**, **drag to reorder**, **rename**, **duplicate**, **merge down**, **flatten**.
- **17 blend modes:** Normal, Multiply, Screen, Overlay, Darken, Lighten, Color dodge, Color burn, Hard light, Soft light, Add (glow), Difference, Exclusion, Hue, Saturation, Color and Luminosity.
- **Clip to the layer below:** shading only appears where the layer underneath already has paint.
- **Lock transparent pixels:** paint only on what is already drawn. Great for recoloring line art.
- **Masks:** hide parts of a layer without erasing them. You can paint on a mask, invert it, turn it off, apply it or delete it.
- **Reference layer:** mark line art as a reference so the Fill tool on other layers follows those lines.
- **Paper:** change the paper color behind all layers, or make it transparent.

---

## Selections

- Box, oval, freehand lasso and auto select by color.
- Hold `Shift` to add to a selection and `Alt` to take some away.
- **Select > All, None, Invert**, **Everything drawn on this layer**, **Grow**, **Shrink** and **Soften edge**.
- **Move Selected Object** lifts what is selected so you can drag it with the mouse. Arrow keys nudge it pixel by pixel.
- `Ctrl+T` resizes or rotates. Press `Enter` to finish or `Esc` to cancel.
- Copy with `Ctrl+C` and paste as a new layer with `Ctrl+V`.
- Filters, fills and the Delete key only affect what is inside the selection.

---

## Fill and gradients

- **Fill** pours color up to the lines around a shape.
- **Close gaps in line art** stops color leaking through small gaps.
- **Grow under lines** removes thin white edges next to lines.
- **Look at: All layers** lets you fill on a color layer while following line art on another layer.
- **Pattern fill** pours comic **screentone** dots or lines.
- **Gradient** includes 12 ready-made gradients: Sunset, Sky, Night, Dawn, Fire, Gold, Ocean, Forest, Chrome, Pastel, Rainbow and Skin.

---

## Shapes, symmetry and rulers

- **Shapes:** line, box, oval, polygon and path. Hold `Shift` for perfect squares, circles and straight angles.
- **Symmetry:** **Mirror my strokes** copies your drawing to the other side. Raise **Sections** for kaleidoscope and snowflake patterns.
- **Perspective:** 1, 2 or 3-point perspective with draggable vanishing points. Every stroke lines up with them.
- **Rulers:** snap strokes to parallel lines, to lines from one point, or to circles around a point.
- **Grid:** shown from the View menu.

---

## Text and fonts

- **561 built-in fonts**: 154 sans serif, 154 display, 81 serif, 131 handwriting and 41 monospace, with a searchable font picker.
- **Fonts installed on your computer** are listed too.
- Bold, italic, size, line alignment and an **outline** that keeps words readable on busy backgrounds.
- **Vertical text** stacks letters top to bottom, as in manga.
- Text stays editable until you rasterize the layer. Move, rotate and resize it with the Move tool.

---

## Vector layers

On a vector layer every line stays a separate object:

- Select a line (`O`) to move it, recolor it, make it thicker or thinner, or delete it.
- Edit its points (`A`) to reshape it.
- The eraser's **Up to crossing** mode removes a line end exactly where it meets another line, so cleaning up inks is very fast.
- **Shape tween** morphs smoothly between two vector drawings with the same lines.
- **Layer > Rasterize** turns it into a normal paint layer.
- Vector lines stay sharp when saved as SVG.

---

## Filters and effects

**30 filters**, each with a live preview on the canvas. Each one is a single undo step.

| Group | Filters |
|---|---|
| **Adjust** | Brightness and contrast; Hue, saturation, brightness; Color balance; Levels; Invert; Black and white; Sepia; Posterize; Threshold; Brightness to opacity (lifts scanned line art off white paper); Change line color; Gradient map |
| **Blur and sharpen** | Gaussian blur, Motion blur, Zoom blur, Sharpen |
| **Effects** | Noise and film grain, Mosaic, Halftone dots, Extract lines, Color fringe, Glow, Vignette, Outline, Drop shadow, Wave |
| **Draw for me** | Speed lines, Focus lines, Cover with screentone, Sunburst rays |

---

## Making comics

<img src="docs/screenshots/comic.png" alt="Comic workspace" width="100%">

- Comic page sizes for manga, US comics, albums and Webtoon (see [Picking a size](#picking-a-size)).
- **8 panel layouts** to start from: Classic mixed page, Six panel grid, Wide opener then four, Nine panel grid, 4-panel strip, Wide/three/wide, and Splash page. You can also set any rows yourself, with margin, gutter and border weight, from **Layer > Comic page layout**.
- The **Panels** layer sits on top with white gutters, so artwork drawn underneath stays inside the frames.
- **Speech balloons** in several shapes, with tails pointing any way.
- **Screentone:** the Manga brush family paints real tone dots and tone lines, and the Fill tool can pour tone into an area.
- **Speed lines and focus lines** from **Filter > Draw for me**.
- **Vertical text** and outlined text for lettering.

---

## Animation

<img src="docs/screenshots/animation.png" alt="Animation workspace with onion skin" width="100%">

### Frame by frame

- The timeline shows every frame. Click a frame number to go there.
- **New drawing** starts a blank drawing on that frame. **Copy drawing** starts from the previous one.
- **Onion skin** shows the drawings before (red) and after (green), with adjustable strength and number of drawings.
- Set **Speed** in frames per second and **Length** in frames. Press `Enter` to play and pause, and use `,` and `.` to step through frames.

### Keyframes

- Move, resize, rotate or fade a layer on two frames, and the app fills in the movement between them.
- **9 kinds of motion:** Smooth, Linear, Ease in, Ease out, Step, Bounce, Elastic, Overshoot and Anticipate.
- Drag the **pivot** to set the point a layer turns around, such as a shoulder.
- **Auto key** records a keyframe whenever you change something.

### Bones

- Drag from joint to joint to build a skeleton.
- **Layer bends with bones** bends the artwork like a puppet.
- **Layer follows selected bone** moves cut-out parts, with each body part on its own layer.
- Pose on any frame and the app fills in every frame between poses. Frame 0 is the rest pose.

### Camera

- Pan, zoom and tilt the camera, each with its own keyframes.
- **Camera view** looks through the camera, and exports follow it.

### Sound

- **File > Add sound** puts music or voice on the timeline (MP3, WAV, OGG, M4A, FLAC). It shows as a waveform and plays along.

### Exporting animation

**File > Export animation** makes:

| Format | Notes |
|---|---|
| **Animated GIF** | Can be see-through |
| **Animated PNG** | Full color with soft see-through edges |
| **MP4** and **WebM** video | Follows the camera and includes the sound. MP4 is offered where the system supports it. |
| **PNG sequence** | A zip of numbered pictures |
| **Sprite sheet** | All frames on one PNG, for games |

Choose the frame range, the size and the background, just like for still pictures.

---

## Files: opening, saving and exporting

### Save, Save as and Export

| Command | Keys | What it does |
|---|---|---|
| **Save** | `Ctrl+S` | Saves to the file you are working on. After you open or save a picture, it saves straight back into that picture with the same settings. |
| **Save as** | `Ctrl+Shift+S` | Saves in any format from the list below |
| **Save as Alike Arts project** | | An `.alike` file with every layer, frame and bone |
| **Export image** | `Ctrl+Shift+E` | A copy in any format, without changing which file you are working on |
| **Export animation** | | GIF, animated PNG, video, PNG sequence or sprite sheet |

<img src="docs/screenshots/save-as.png" alt="Save as window with background choice" width="100%">

### Choose the background

Every time you save or export a picture, you choose what goes behind it:

- **Paper**: the drawing's paper color
- **See-through**: a transparent background
- **White**, **Black**, or **any color** you pick

You can also scale the picture from 10% to 800% (whole-number enlargements keep pixel art sharp), set the quality for JPEG and WebP, and choose which sizes go inside an icon file.

### Supported formats

| Format | Open | Save | Keeps layers | Can be see-through |
|---|:---:|:---:|:---:|:---:|
| Alike Arts project (`.alike`) | ✓ | ✓ | ✓ | ✓ |
| PNG and animated PNG | ✓ | ✓ | | ✓ |
| JPEG | ✓ | ✓ | | |
| WebP (also animated, to open) | ✓ | ✓ | | ✓ |
| GIF (also animated) | ✓ | ✓ | | ✓ |
| BMP | ✓ | ✓ | | ✓ |
| TIFF (pages open as layers) | ✓ | ✓ | | ✓ |
| TGA | ✓ | ✓ | | ✓ |
| ICO and CUR icons | ✓ | ✓ | | ✓ |
| Photoshop (`.psd`) | ✓ | ✓ | ✓ | ✓ |
| OpenRaster (`.ora`) | ✓ | ✓ | ✓ | ✓ |
| SVG (vector lines stay sharp) | ✓ | ✓ | ✓ | ✓ |
| PDF | | ✓ | | ✓ |
| QOI | ✓ | ✓ | | ✓ |
| Netpbm (PPM, PGM, PBM, PAM) | ✓ | ✓ | | PAM only |
| AVIF | ✓ | | | ✓ |
| Krita (`.kra`, finished picture) | ✓ | | | ✓ |

Notes:

- Opened PSD and OpenRaster files keep their layers, blend modes and opacity.
- Animated GIF, PNG and WebP files open as animations on the timeline.
- Formats without layers store the finished picture. The app tells you when layers will be joined, so you can save an `.alike` project too.
- **File > Add image as a layer** places any picture into your current drawing.

---

## Undo and recovery

- **Unlimited undo and redo** (`Ctrl+Z` / `Ctrl+Y`), including for deleted and merged layers, filters and transforms. You can set a step limit and a memory limit in Options.
- **Recovery copy:** the app quietly saves your work while you draw. If the app closes by accident, choose **Open old drawings** on the start screen to get it back.
- When you close a drawing with unsaved changes, the app asks whether to **Save**, **Don't save** or **Cancel**.

---

## Options

Open **Options** from the start screen or the **Edit** menu.

| Section | What you can change |
|---|---|
| **Look** | Color theme (Graphite, Midnight, Warm dark, Slate, Pure black), highlight color, the area around the canvas, interface size, left-handed layout, tips under each tool, interface animations |
| **Start screen** | Background (paintings popping in and out, sliding gallery wall, paint splats or still), motion speed, whether to show classic paintings, whether the app opens on the start screen |
| **Drawing** | Pen pressure feel, mouse line weight by speed, extra smoothing for every brush, brush pointer shape, starting tool |
| **Controls** | Mouse wheel zooms or scrolls, zoom speed, right-click picks a color, fingers can draw or only the pen |
| **New drawings and animation** | Paper color, frames per second, animation length, onion skin strength and number of drawings |
| **Safety** | How often to save a recovery copy, undo steps to keep, undo memory limit |

---

## Keyboard shortcuts

On a Mac, use **⌘** instead of **Ctrl** and **⌥** instead of **Alt**. **Help > Keyboard shortcuts** shows this list inside the app.

| Keys | Action |
|---|---|
| `B` `E` `N` | Brush, Eraser, Blend |
| `G` `D` `U` | Fill, Gradient, Shapes |
| `V` | Move and transform |
| `M` / `L` | Select box / lasso |
| `W` | Auto select |
| `O` / `A` | Select lines / edit points |
| `T` | Text |
| `Y` | Symmetry and rulers |
| `P` / `C` | Bones / camera |
| `I` or right-click | Pick a color |
| `Space` + drag | Pan |
| Mouse wheel | Zoom |
| `R`, then drag | Rotate the view |
| `F` | Flip the view |
| `[` and `]` | Brush size |
| `X` | Swap colors |
| `Ctrl+Z` / `Ctrl+Y` | Undo / redo |
| `Ctrl+T` | Resize or rotate |
| `Ctrl+A` / `Ctrl+D` | Select all / none |
| `Ctrl+C` / `Ctrl+V` | Copy / paste as a new layer |
| `Delete` | Clear the selection |
| `Alt+Backspace` | Fill with the drawing color |
| `Ctrl+0` / `Ctrl+1` | Fit to window / actual size |
| `Ctrl+S` | Save |
| `Ctrl+Shift+S` | Save as any format |
| `Ctrl+Shift+E` | Export image |
| `,` and `.` | Previous / next frame |
| `Enter` | Play or pause |
| `K` | Add keyframe |
| `Alt+N` | New drawing on this frame |
| `Tab` | Hide or show panels |
| `F11` | Full screen |

On a touch screen, use two fingers to pan, zoom and rotate.

---

## Tutorials

**Tutorials** on the start screen has 20 short lessons. Press **Try it now** and the app opens with a guide that walks you through each step and highlights the part of the screen it is talking about.

1. Your first drawing
2. Moving around the canvas
3. Brushes
4. Colors and color sets
5. Erasing and undo
6. Layers
7. Layer tricks
8. Selecting, moving and resizing
9. Fill and gradients
10. Shapes, symmetry and rulers
11. Text
12. Vector layers
13. Filters and effects
14. Making a comic page
15. Animation, frame by frame
16. Animation with keyframes
17. Animation with bones
18. Camera and sound
19. Saving, opening and exporting
20. Making the app yours

---

## Building from source

Alike Arts is written in plain HTML, CSS and JavaScript, with no build step for the app itself. The desktop program is built with [Electron](https://www.electronjs.org/) and [electron-builder](https://www.electron.build/).

### Run it in a browser

1. Unzip `source/fonts/font-files.zip` into `source/fonts`.
2. Open `source/index.html` in Chrome, Edge or another Chromium-based browser.

Desktop-only features, such as the native Save dialog and the recent files list, need the desktop program.

### Build the desktop program

You need **Node.js 20 or newer**.

1. Make a folder containing the files from `source/desktop-shell` (`main.js`, `preload.js`, `package.json`, `afterPack.js`, `installer.nsi`) and a `build` folder holding `icon.ico`, `icon.icns` and an `icons` folder of PNGs (`16x16.png` to `512x512.png`).
2. Copy the `source` folder into it and name the copy `app`. Unzip `app/fonts/font-files.zip` into `app/fonts`.
3. Install the build tools:

   ```sh
   npm install
   ```

4. Try it:

   ```sh
   npx electron .
   ```

5. Build for each system:

   ```sh
   # Windows portable program (and dist/win-unpacked for the installer)
   npx electron-builder --win portable --x64
   makensis installer.nsi          # Windows installer, needs NSIS 3

   # Linux AppImage and tar.xz, x64 and arm64
   npx electron-builder --linux AppImage tar.xz --x64 --arm64

   # macOS zip, Apple chips and Intel
   npx electron-builder --mac
   ```

On Linux, `afterPack.js` adds a small `alike-arts` start script that uses Chromium's sandbox helper when it is installed by the `.deb` package, and starts without it otherwise. The `.deb` packages are assembled with `dpkg-deb` from the unpacked build, with the program in `/opt/Alike Arts`.

For macOS, `afterPack.js` signs the app ad hoc with [rcodesign](https://github.com/indygreg/apple-platform-rs) so Macs with Apple chips will open it. Put the tool at `tools/rcodesign` or set the `RCODESIGN` environment variable. To remove the first-launch warning, sign with an Apple Developer ID and notarize the app.

---

## Project layout

```
source/
├── index.html          the app window
├── style.css           all styling
├── core.js             drawings and layers, combining layers, undo history
├── brushes.js          brush tips, the 212 brush presets and the painting engine
├── palettes.js         the 356 color sets
├── tools.js            painting, fill, shapes, selection, text and other tools
├── tools2.js           move and transform, Move Selected Object, pixel-exact pointer
├── fonts.js            font picker and font loading
├── fonts/              font catalog, font files and their licenses
├── anim.js             timeline, keyframes, bones, camera and sound
├── filters.js          the 30 filters
├── io.js               projects, Photoshop files, brushes and animation export
├── formats.js          every picture format, plus the Save, Save as and Export windows
├── ui.js               panels: tools, brushes, options, color and layers
├── home.js             start screen, options, tutorials and update notes
├── app.js              menus, dialogs, keyboard shortcuts and start-up
├── vendor/             ag-psd, UTIF.js and pako, with their licenses
└── desktop-shell/      Electron wrapper, installer script and build notes
```

---

## Version history

**1.6.0**
- Save as any picture format: PNG, JPEG, WebP, GIF, TIFF, BMP, TGA, ICO, PSD, OpenRaster, SVG, PDF, QOI and Netpbm
- Open and edit all those formats, plus AVIF and Krita files
- Choose the background when saving: paper, see-through, white, black or any color
- `Ctrl+S` saves back into the picture you opened
- Animated GIF, PNG and WebP pictures open as animations
- Export animations as see-through GIFs and animated PNGs
- Layers are kept in PSD and OpenRaster files
- Vector lines stay sharp in SVG files
- Versions for macOS (Apple chips and Intel) and Linux (x64 and arm64)

**1.5.0**
- Move Selected Object button for the Select tools
- 561 fonts with a searchable font picker, plus fonts installed on your computer
- Pixel Perfect, Square Brush and Perfect Diameter brush options
- Brush pointer shows the exact pixels it will paint
- Arrow keys nudge a selection
- New "Save your changes?" window in the app's own style

**1.4.0**
- Paintings pop in and out on the start screen
- Unlimited undo and redo, even for deleted and merged layers
- Undo works right after changing brushes
- Pen strokes always finish, even when the pen leaves the window
- 20 tutorials for beginners with a step-by-step guide
- One-click reset for a changed brush

**1.3.0**
- Hundreds of new color sets with search
- Moving start screen backgrounds with classic paintings
- Much faster painting on big canvases, quicker saving and lighter memory use
- Smoother interface animations

**1.2.0**
- New start screen
- Guided New drawing setup for Draw, Comic and Animation
- Sizes from 144p to 16K, plus any custom resolution
- Options to customize how the app looks and works
- More onion skin frames

**1.1.0**
- Windows program with installer
- 212 brushes and your own brush stamps
- Layer masks
- Photoshop file import and export
- Sound on the timeline

**1.0.0**
- First release: drawing, comic and animation tools

---

## Credits and licenses

Alike Arts is made by **Alike**. Copyright © 2026 Alike.

Alike Arts uses these open-source projects, each under its own license:

| Project | Used for | License |
|---|---|---|
| [Electron](https://www.electronjs.org/) | The desktop program | MIT |
| [ag-psd](https://github.com/Agamnentzar/ag-psd) | Reading and writing Photoshop files and brushes | MIT |
| [UTIF.js](https://github.com/photopea/UTIF.js) | Reading and writing TIFF files | MIT |
| [pako](https://github.com/nodeca/pako) | Decompression for TIFF files | MIT |
| [Fontsource](https://fontsource.org/) / Google Fonts | The 561 built-in fonts | SIL Open Font License, Apache License 2.0 and Ubuntu Font Licence (each family keeps its own; see `source/fonts/FONT-LICENSES.txt`) |

The license texts for ag-psd, UTIF.js and pako are in `source/vendor/`.

The classic paintings on the start screen are public-domain works, downloaded once from Wikipedia. You can turn this off in **Options** to use the built-in drawings instead. This is the only time the app goes online.
