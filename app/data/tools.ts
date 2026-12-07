/**
 * ==========================================
 * A2TOOL – SINGLE SOURCE OF TRUTH FOR ALL TOOLS
 * ==========================================
 * Every tool page, the sitemap, the home page, category pages, related tools
 * and all SEO (meta tags, Open Graph, JSON-LD, FAQ, HowTo) are generated from
 * this file. To add a tool: add an entry here, then create
 * app/tools/<categoryDir>/<slug>/page.tsx using `toolMetadata` + `ToolShell`.
 */
import type { LucideIcon } from "lucide-react";
import {
  Phone, Lock, KeyRound, QrCode, Link2, NotebookPen, Ruler, Coins, Timer, CalendarDays,
  Hash, Binary, Braces, FileCode, Sheet, Palette, ShieldCheck, FileArchive, FileType,
  Fingerprint, Type, CaseSensitive, Eraser, Volume2, Mic, Calculator, Sigma, Percent,
  ReceiptText, BadgePercent, Landmark, Cake, HeartPulse, ImageDown, Crop, CircleDashed,
  Instagram, SquareRoundCorner, Repeat2, Pipette, RotateCw, Stamp, WandSparkles, ScanSearch,
  Image as ImageIcon, Wrench, FileText, FileImage, Combine, TrendingUp, Keyboard, FileKey,
} from "lucide-react";

export const SITE = {
  name: "A2Tool",
  url: "https://a2tool.com",
  tagline: "Free Online Tools for Text, Images, Calculators & Developers",
  description:
    "40+ free browser tools: compress and resize images, generate QR codes, format JSON, count words, calculate EMI and GST, and more. Fast, private, no sign-up.",
  twitter: "@a2tool",
  email: "a2tool@zohomail.in",
  locale: "en_US",
};

export type CategoryKey = "text" | "image" | "calculator" | "utility";

export interface Category {
  key: CategoryKey;
  name: string;
  short: string;
  dir: string;
  path: string;
  title: string;
  description: string;
  intro: string;
  icon: LucideIcon;
  accent: string; // tailwind gradient classes
}

export const CATEGORIES: Record<CategoryKey, Category> = {
  image: {
    key: "image",
    name: "Image Tools",
    short: "Image",
    dir: "imageTools",
    path: "/tools/imageTools/",
    title: "Free Image Tools – Compress, Resize, Crop & Convert",
    description:
      "Free image tools that work in your browser: compress, resize, crop, convert, watermark, rotate, add filters and view EXIF data. No upload, no sign-up.",
    intro:
      "Edit, optimise and convert photos without uploading them anywhere. Every image tool processes your files locally in the browser, so your pictures stay private.",
    icon: ImageIcon,
    accent: "from-pink-500 to-violet-500",
  },
  text: {
    key: "text",
    name: "Text Tools",
    short: "Text",
    dir: "textTools",
    path: "/tools/textTools/",
    title: "Free Text Tools – Word Counter, Case Converter & More",
    description:
      "Free text tools: count words and characters, change text case, clean and format text, convert text to speech and speech to text. Instant and private.",
    intro:
      "Write, analyse and transform text instantly. Count words, fix casing, clean messy copy, or listen to and dictate text — all inside your browser.",
    icon: Type,
    accent: "from-sky-500 to-indigo-500",
  },
  calculator: {
    key: "calculator",
    name: "Calculators",
    short: "Calculator",
    dir: "calculatorTools",
    path: "/tools/calculatorTools/",
    title: "Free Online Calculators – EMI, GST, BMI, Age & More",
    description:
      "Accurate free online calculators: EMI loan calculator, GST/VAT, discount, percentage, BMI, age, scientific and basic calculator. Instant results.",
    intro:
      "Quick, accurate calculators for money, health and everyday maths. Results update as you type and every calculation runs privately on your device.",
    icon: Calculator,
    accent: "from-emerald-500 to-teal-500",
  },
  utility: {
    key: "utility",
    name: "Utility & Developer Tools",
    short: "Utility",
    dir: "utilityTools",
    path: "/tools/utilityTools/",
    title: "Free Developer Tools – JSON, QR Code, Base64 & More",
    description:
      "Free developer and everyday utilities: JSON formatter, QR code generator, password generator, Base64, UUID, unit and currency converter, notepad and more.",
    intro:
      "Everyday helpers for developers, creators and professionals — format JSON, generate QR codes and passwords, convert units and timestamps, and more.",
    icon: Wrench,
    accent: "from-amber-500 to-orange-500",
  },
};

export const CATEGORY_ORDER: CategoryKey[] = ["image", "text", "calculator", "utility"];

export interface FAQ {
  q: string;
  a: string;
}

export interface Tool {
  slug: string;
  category: CategoryKey;
  name: string;
  /** SEO <title> (site name is appended automatically). Keep ≤ 60 chars. */
  title: string;
  /** Meta description, 120–160 chars. */
  description: string;
  /** Short card text. */
  short: string;
  keywords: string[];
  icon: LucideIcon;
  howTo: string[];
  features: string[];
  faqs: FAQ[];
  popular?: boolean;
  isNew?: boolean;
}

export const TOOLS: Tool[] = [
  /* ============================ IMAGE ============================ */
  {
    slug: "image-compressor",
    category: "image",
    name: "Image Compressor",
    title: "Image Compressor – Compress JPG, PNG & WebP Online",
    description:
      "Compress JPG, PNG and WebP images online without visible quality loss. Batch compress, set quality and max size, and download as ZIP. 100% private.",
    short: "Shrink JPG, PNG and WebP files without visible quality loss.",
    keywords: ["image compressor", "compress image", "compress jpg", "reduce image size", "compress png online", "photo compressor"],
    icon: ImageDown,
    popular: true,
    howTo: [
      "Drop one or more images onto the upload area or click to browse.",
      "Pick a quality level, maximum width and output format.",
      "Compare original and compressed sizes for each file.",
      "Download images one by one or all together as a ZIP.",
    ],
    features: [
      "Batch compression of multiple images at once",
      "Adjustable quality, max dimensions and output format (JPG, PNG, WebP)",
      "Before/after size comparison with percentage saved",
      "Download all as ZIP",
      "Runs locally — images are never uploaded",
    ],
    faqs: [
      { q: "Will compressing reduce image quality?", a: "At 70–85% quality the difference is usually invisible to the eye while the file size drops by 50–80%. You can raise the quality slider if you need sharper output." },
      { q: "Are my images uploaded to a server?", a: "No. Compression happens entirely in your browser using the Canvas API, so your photos never leave your device." },
      { q: "Which format gives the smallest file?", a: "WebP usually produces the smallest files at the same visual quality, followed by JPG. PNG is best for graphics with transparency." },
    ],
  },
  {
    slug: "resizer-cropper",
    category: "image",
    name: "Image Resizer & Cropper",
    title: "Image Resizer & Cropper – Resize and Crop Photos Online",
    description:
      "Resize images to exact pixels or percentages and crop with preset aspect ratios like 1:1, 16:9 and 4:5. Free online image resizer that runs in your browser.",
    short: "Resize to exact pixels and crop with preset aspect ratios.",
    keywords: ["image resizer", "resize image", "crop image", "image cropper", "resize photo online", "change image size"],
    icon: Crop,
    popular: true,
    howTo: [
      "Upload an image from your device.",
      "Drag the crop box or choose an aspect ratio preset.",
      "Enter the output width and height, keeping the ratio locked if you like.",
      "Choose a format and quality, then download.",
    ],
    features: [
      "Free crop and aspect presets (1:1, 4:3, 16:9, 9:16, 4:5)",
      "Resize by pixels with aspect-ratio lock",
      "Export to JPG, PNG or WebP with quality control",
      "Live preview of the output size",
    ],
    faqs: [
      { q: "Can I resize without cropping?", a: "Yes. Choose the 'Free' ratio and leave the crop box covering the full image, then set the new width and height." },
      { q: "Does resizing make my image blurry?", a: "Making an image smaller keeps it sharp. Enlarging beyond the original size can soften detail because extra pixels must be interpolated." },
      { q: "Is there a file size limit?", a: "There is no upload limit because nothing is uploaded; very large images depend only on your device's memory." },
    ],
  },
  {
    slug: "circular-cropper",
    category: "image",
    name: "Circular Image Cropper",
    title: "Circle Crop Image – Circular Image Cropper Online",
    description:
      "Crop any photo into a perfect circle for profile pictures and avatars. Zoom, position, add a border and download a transparent PNG. Free and private.",
    short: "Crop photos into perfect circles for avatars and profiles.",
    keywords: ["circle crop", "circular image cropper", "crop image in circle", "round profile picture", "avatar maker"],
    icon: CircleDashed,
    howTo: [
      "Upload the photo you want to crop.",
      "Zoom and drag to position the subject inside the circle.",
      "Optionally add a border colour and width.",
      "Download the result as a transparent PNG.",
    ],
    features: [
      "Perfect circle crop with transparent background",
      "Zoom and drag positioning",
      "Optional border with custom colour",
      "Ideal for WhatsApp, LinkedIn, Discord and Instagram avatars",
    ],
    faqs: [
      { q: "Why is the downloaded file a PNG?", a: "PNG supports transparency, so the area outside the circle stays transparent instead of white." },
      { q: "What size should a profile picture be?", a: "Most platforms display avatars at 400×400 px or smaller, so exporting at 400–1000 px keeps it crisp." },
      { q: "Is my photo stored anywhere?", a: "No, cropping is done in your browser and nothing is uploaded." },
    ],
  },
  {
    slug: "instagram-resizer",
    category: "image",
    name: "Instagram Image Resizer",
    title: "Instagram Image Resizer – Post, Story & Reel Sizes",
    description:
      "Resize photos to the perfect Instagram size: square post 1080×1080, portrait 1080×1350, story and reel 1080×1920. Fit or fill with blur or colour background.",
    short: "Perfect sizes for Instagram posts, stories and reels.",
    keywords: ["instagram resizer", "resize image for instagram", "instagram post size", "instagram story size", "no crop instagram"],
    icon: Instagram,
    howTo: [
      "Upload your photo.",
      "Choose Post (1:1), Portrait (4:5), Landscape (1.91:1) or Story/Reel (9:16).",
      "Pick Fit (with blurred or coloured background) or Fill (crop).",
      "Download the Instagram-ready image.",
    ],
    features: [
      "All current Instagram sizes in one click",
      "No-crop mode with blurred or solid background",
      "Full 1080 px export for maximum quality",
    ],
    faqs: [
      { q: "What is the best Instagram post size?", a: "1080×1350 px (4:5 portrait) takes up the most space in the feed; 1080×1080 px is the classic square." },
      { q: "How do I post a full photo without cropping?", a: "Use Fit mode. The whole picture is placed on a blurred or coloured background in the right ratio." },
      { q: "What size is an Instagram story?", a: "Stories and Reels use 1080×1920 px (9:16)." },
    ],
  },
  {
    slug: "round-corners",
    category: "image",
    name: "Round Corners on Image",
    title: "Round Image Corners Online – Add Rounded Corners",
    description:
      "Add smooth rounded corners to any image with an adjustable radius, optional border and transparent background. Download as PNG. Free and runs in your browser.",
    short: "Add smooth rounded edges to photos and screenshots.",
    keywords: ["round corners image", "rounded corners online", "round image edges", "curve image corners"],
    icon: SquareRoundCorner,
    howTo: [
      "Upload an image.",
      "Drag the radius slider until the corners look right.",
      "Optionally set a background colour instead of transparency.",
      "Download as PNG.",
    ],
    features: [
      "Adjustable corner radius in pixels or percent",
      "Transparent or solid background",
      "Great for screenshots, product shots and UI mockups",
    ],
    faqs: [
      { q: "Why does the image need to be PNG?", a: "Only PNG (and WebP) keep the corners transparent. JPG would fill them with a solid colour." },
      { q: "Can I make a full circle?", a: "Setting the radius to 50% on a square image gives a circle; for precise circles use the Circular Image Cropper." },
      { q: "Is it free?", a: "Yes, completely free with no watermark." },
    ],
  },
  {
    slug: "format-converter",
    category: "image",
    name: "Image Format Converter",
    title: "Image Converter – Convert JPG, PNG, WebP, AVIF & HEIC",
    description:
      "Convert images between JPG, PNG, WebP, AVIF, BMP and HEIC online. Batch convert with quality control and download as ZIP. Fast, free and private.",
    short: "Convert between JPG, PNG, WebP, AVIF and more.",
    keywords: ["image converter", "png to jpg", "jpg to png", "webp to jpg", "heic to jpg", "convert image format"],
    icon: Repeat2,
    popular: true,
    howTo: [
      "Add one or more images (HEIC is supported).",
      "Choose the target format and quality.",
      "Click Convert.",
      "Download each file or all as a ZIP.",
    ],
    features: [
      "JPG, PNG, WebP, AVIF and BMP output",
      "HEIC/HEIF iPhone photo support",
      "Batch conversion with ZIP download",
      "Quality control for lossy formats",
    ],
    faqs: [
      { q: "How do I convert HEIC to JPG?", a: "Upload your HEIC photos, select JPG as the output format and press Convert. The images are decoded in your browser." },
      { q: "Is WebP better than JPG?", a: "WebP is typically 25–35% smaller than JPG at the same quality and supports transparency. All modern browsers support it." },
      { q: "Does conversion lose quality?", a: "Converting to PNG is lossless. JPG, WebP and AVIF are lossy; use 90%+ quality to keep near-original detail." },
    ],
  },
  {
    slug: "color-picker",
    category: "image",
    name: "Image Color Picker",
    title: "Image Color Picker – Get HEX & RGB Colors from an Image",
    description:
      "Pick any color from an image and get HEX, RGB, HSL and CMYK codes. Extract a dominant color palette and copy values in one click. Free online eyedropper.",
    short: "Pick colors and extract palettes from any image.",
    keywords: ["image color picker", "color picker from image", "get hex from image", "eyedropper online", "extract color palette"],
    icon: Pipette,
    howTo: [
      "Upload an image.",
      "Hover to preview and click to pick a color.",
      "Copy the HEX, RGB, HSL or CMYK value.",
      "Use the extracted palette for your designs.",
    ],
    features: [
      "Pixel-accurate eyedropper with magnifier",
      "HEX, RGB, HSL and CMYK output",
      "Automatic dominant-color palette",
      "Pick history with one-click copy",
    ],
    faqs: [
      { q: "How do I find the HEX code of a color in a picture?", a: "Upload the picture and click the spot you want. The HEX code appears instantly and can be copied with one click." },
      { q: "What is the difference between RGB and HEX?", a: "They describe the same color. HEX is RGB written as three two-digit hexadecimal numbers, e.g. rgb(255, 0, 0) = #FF0000." },
      { q: "Can I extract a palette?", a: "Yes, the tool automatically finds the most dominant colors in the image." },
    ],
  },
  {
    slug: "rotator-flipper",
    category: "image",
    name: "Image Rotator & Flipper",
    title: "Rotate & Flip Image Online – Free Image Rotator",
    description:
      "Rotate images 90°, 180° or any custom angle and flip them horizontally or vertically. Preview instantly and download in JPG, PNG or WebP. Free and private.",
    short: "Rotate by any angle and mirror images horizontally or vertically.",
    keywords: ["rotate image", "flip image", "mirror image online", "rotate photo", "image rotator"],
    icon: RotateCw,
    howTo: [
      "Upload your image.",
      "Rotate in 90° steps or use the slider for a custom angle.",
      "Flip horizontally or vertically if needed.",
      "Download in your preferred format.",
    ],
    features: [
      "90° quick rotate and free-angle rotation",
      "Horizontal and vertical flip (mirror)",
      "Transparent or coloured fill for angled rotation",
      "JPG, PNG and WebP export",
    ],
    faqs: [
      { q: "How do I mirror a photo?", a: "Click 'Flip horizontal' to mirror it left-to-right, then download." },
      { q: "Why are there empty corners after rotating 15°?", a: "Rotating by a non-right angle makes the canvas larger. The corners are filled with transparency or the colour you choose." },
      { q: "Is quality lost when rotating?", a: "90° rotations are pixel-perfect. Arbitrary angles require resampling, which is barely noticeable." },
    ],
  },
  {
    slug: "watermark-tool",
    category: "image",
    name: "Image Watermark Tool",
    title: "Add Watermark to Photo Online – Text & Logo Watermark",
    description:
      "Add a text or logo watermark to your photos online. Control position, size, opacity, rotation and tiling, then download. Protect your images for free.",
    short: "Protect photos with a text or logo watermark.",
    keywords: ["add watermark", "watermark photo", "watermark image online", "logo watermark", "text watermark"],
    icon: Stamp,
    howTo: [
      "Upload the photo to protect.",
      "Type your watermark text or upload a logo.",
      "Adjust position, size, opacity, rotation and tiling.",
      "Download the watermarked image.",
    ],
    features: [
      "Text and image/logo watermarks",
      "9-point positioning plus tiled pattern",
      "Opacity, size, rotation, font and colour controls",
      "Full-resolution export",
    ],
    faqs: [
      { q: "Where should I place a watermark?", a: "A semi-transparent tiled or centred watermark is hardest to remove; a corner watermark is less intrusive." },
      { q: "Can I use my logo?", a: "Yes, upload a PNG logo — transparent backgrounds work best." },
      { q: "Is my photo uploaded?", a: "No, everything is processed locally in your browser." },
    ],
  },
  {
    slug: "filters-effects",
    category: "image",
    name: "Image Filters & Effects",
    title: "Photo Filters Online – Brightness, Contrast & Sepia",
    description:
      "Apply photo filters and effects online: brightness, contrast, saturation, blur, grayscale, sepia, invert and one-click presets. Free browser photo editor.",
    short: "Adjust brightness, contrast and apply filter presets.",
    keywords: ["photo filters", "image filters online", "sepia filter", "grayscale image", "adjust brightness contrast"],
    icon: WandSparkles,
    howTo: [
      "Upload an image.",
      "Pick a preset or fine-tune each slider.",
      "Compare against the original.",
      "Download the edited image.",
    ],
    features: [
      "Brightness, contrast, saturation, hue, blur and more",
      "One-click presets (Vintage, B&W, Warm, Cool…)",
      "Hold-to-compare with original",
      "Full-resolution JPG/PNG/WebP export",
    ],
    faqs: [
      { q: "Will filters reduce resolution?", a: "No. The filters are applied to the full-size image before download." },
      { q: "How do I make a photo black and white?", a: "Choose the B&W preset or set Grayscale to 100%." },
      { q: "Can I undo changes?", a: "Yes, use Reset to return every slider to its default." },
    ],
  },
  {
    slug: "metadata-viewer",
    category: "image",
    name: "Image Metadata (EXIF) Viewer",
    title: "EXIF Viewer – View & Remove Photo Metadata Online",
    description:
      "View EXIF metadata of photos: camera, lens, ISO, shutter speed, date and GPS location. Remove all metadata before sharing. Free, private, no upload.",
    short: "Read EXIF data and strip metadata before sharing.",
    keywords: ["exif viewer", "image metadata viewer", "remove exif", "photo metadata", "gps location from photo"],
    icon: ScanSearch,
    howTo: [
      "Upload a JPG, PNG, HEIC or WebP photo.",
      "Browse camera, exposure, date and GPS details.",
      "Open the location on a map if GPS data exists.",
      "Click 'Remove metadata' to download a clean copy.",
    ],
    features: [
      "Full EXIF, IPTC and XMP readout",
      "GPS coordinates with map link",
      "One-click metadata removal",
      "Copy or export metadata as JSON",
    ],
    faqs: [
      { q: "What is EXIF data?", a: "EXIF is information stored inside a photo by the camera — model, lens, exposure settings, date and sometimes GPS location." },
      { q: "Why should I remove metadata?", a: "Photos taken on phones often contain your exact GPS location. Removing metadata protects your privacy when sharing online." },
      { q: "Does removing metadata change the image?", a: "The picture looks the same; only the hidden information is removed." },
    ],
  },

  {
    slug: "jpg-to-pdf",
    category: "image",
    name: "JPG to PDF Converter",
    title: "JPG to PDF – Convert Images to PDF Online Free",
    description:
      "Convert JPG, PNG, WebP and HEIC images into one PDF. Reorder pages, pick A4, Letter or fit-to-image size, set margins and orientation. Private, no upload.",
    short: "Turn photos and scans into a single PDF.",
    keywords: ["jpg to pdf", "image to pdf", "png to pdf", "convert jpg to pdf", "photo to pdf", "images to pdf converter"],
    icon: FileImage,
    isNew: true,
    howTo: [
      "Add one or more images (JPG, PNG, WebP, GIF or HEIC).",
      "Drag or use the arrows to put pages in order; rotate any page if needed.",
      "Choose page size, orientation, margins and image quality.",
      "Click Create PDF and download.",
    ],
    features: [
      "Many images into one PDF, or one PDF per image",
      "Reorder, rotate and remove pages",
      "A4, Letter, Legal or page-fits-image sizes",
      "Auto or fixed orientation, margins and fit/fill modes",
      "Compression control to keep the PDF small",
      "Runs in your browser — images are never uploaded",
    ],
    faqs: [
      { q: "Is the JPG to PDF converter free?", a: "Yes, it's completely free with no watermark and no limit on the number of images." },
      { q: "Are my photos uploaded?", a: "No. The PDF is created in your browser, so your images never leave your device." },
      { q: "Can I convert iPhone HEIC photos?", a: "Yes, HEIC/HEIF photos are converted automatically before they're added to the PDF." },
      { q: "How do I make the PDF smaller?", a: "Lower the image quality slider or the maximum image size. Scans of documents usually look fine at 70–80% quality." },
    ],
  },
  /* ============================ TEXT ============================ */
  {
    slug: "word-counter",
    category: "text",
    name: "Word Counter",
    title: "Word Counter – Count Words, Characters & Reading Time",
    description:
      "Free online word counter: count words, characters, sentences, paragraphs, reading and speaking time, and keyword density as you type. Fast and private.",
    short: "Count words, characters, sentences and reading time.",
    keywords: ["word counter", "character counter", "count words", "reading time calculator", "keyword density"],
    icon: FileText,
    popular: true,
    howTo: [
      "Type or paste your text into the editor.",
      "See words, characters, sentences and paragraphs update live.",
      "Check reading time, speaking time and top keywords.",
      "Copy, download or clear the text when done.",
    ],
    features: [
      "Words, characters (with/without spaces), sentences, paragraphs",
      "Reading and speaking time estimates",
      "Keyword density table",
      "Character limit checks for Twitter/X, meta descriptions and more",
      "Auto-saved in your browser",
    ],
    faqs: [
      { q: "How is reading time calculated?", a: "Reading time assumes an average of 238 words per minute; speaking time assumes 150 words per minute." },
      { q: "Is my text saved or sent anywhere?", a: "Your text is only stored in your own browser's local storage so you don't lose it. It is never sent to a server." },
      { q: "Does it count characters with spaces?", a: "Yes, both characters with spaces and without spaces are shown." },
    ],
  },
  {
    slug: "text-case-converter",
    category: "text",
    name: "Text Case Converter",
    title: "Case Converter – UPPERCASE, lowercase, Title Case & More",
    description:
      "Convert text to UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, kebab-case and more in one click. Free online case converter.",
    short: "UPPER, lower, Title, Sentence, camelCase, snake_case and more.",
    keywords: ["case converter", "uppercase converter", "title case converter", "lowercase to uppercase", "camelcase converter"],
    icon: CaseSensitive,
    howTo: [
      "Paste your text.",
      "Click the case you want.",
      "Copy the result or download it as a .txt file.",
    ],
    features: [
      "12 case styles including camelCase, PascalCase, snake_case, kebab-case",
      "Alternating and inverse case",
      "Live character and word count",
      "Copy and download buttons",
    ],
    faqs: [
      { q: "What is Title Case?", a: "Title Case capitalises the first letter of each major word, as in headlines and book titles." },
      { q: "What is camelCase?", a: "camelCase joins words without spaces and capitalises each word after the first, e.g. 'myVariableName'. It is common in programming." },
      { q: "Does it work with other languages?", a: "Yes, upper and lower case work for any language with letter case, including accented characters." },
    ],
  },
  {
    slug: "text-cleaner",
    category: "text",
    name: "Text Cleaner & Formatter",
    title: "Text Cleaner – Remove Extra Spaces, Line Breaks & HTML",
    description:
      "Clean and format text online: remove extra spaces, empty lines, line breaks, HTML tags, duplicate lines, emojis and special characters. Sort lines too.",
    short: "Remove extra spaces, line breaks, HTML tags and duplicates.",
    keywords: ["text cleaner", "remove extra spaces", "remove line breaks", "remove html tags", "remove duplicate lines"],
    icon: Eraser,
    howTo: [
      "Paste the messy text.",
      "Tick the cleaning options you need.",
      "Review the cleaned output.",
      "Copy or download the result.",
    ],
    features: [
      "Trim and collapse whitespace",
      "Remove line breaks, empty lines and duplicate lines",
      "Strip HTML tags, URLs, emojis and special characters",
      "Sort lines A–Z / Z–A",
    ],
    faqs: [
      { q: "How do I remove line breaks from copied PDF text?", a: "Enable 'Remove line breaks'. Paragraph breaks can be kept with 'Keep paragraphs'." },
      { q: "Can I remove duplicate lines?", a: "Yes, enable 'Remove duplicate lines' to keep only the first occurrence of each line." },
      { q: "Is my text private?", a: "Yes, all cleaning happens in your browser." },
    ],
  },
  {
    slug: "text-to-speech",
    category: "text",
    name: "Text to Speech",
    title: "Text to Speech Online – Free Natural Voice Reader",
    description:
      "Convert text to speech online for free. Choose from natural voices and languages, adjust speed and pitch, and listen with word highlighting. No sign-up.",
    short: "Read text aloud with natural voices, speed and pitch control.",
    keywords: ["text to speech", "tts online", "read text aloud", "text to voice", "free text to speech"],
    icon: Volume2,
    howTo: [
      "Type or paste text.",
      "Choose a voice and language.",
      "Adjust speed, pitch and volume.",
      "Press Play; pause or stop at any time.",
    ],
    features: [
      "All voices installed on your device/browser",
      "Speed, pitch and volume controls",
      "Pause, resume and stop",
      "Live word highlighting while reading",
    ],
    faqs: [
      { q: "Which languages are supported?", a: "Any language your device has a voice for — usually English, Hindi, Spanish, French, German and many more." },
      { q: "Is it free?", a: "Yes, it uses your browser's built-in speech engine, so it is free and unlimited." },
      { q: "Why do voices differ between devices?", a: "Voices come from your operating system and browser; Chrome and Edge often include extra online voices." },
    ],
  },
  {
    slug: "speech-to-text",
    category: "text",
    name: "Speech to Text",
    title: "Speech to Text Online – Free Voice Typing & Dictation",
    description:
      "Free speech to text: dictate in English, Hindi and 50+ languages and see real-time transcription. Copy or download the text. Works in Chrome and Edge.",
    short: "Real-time voice typing in many languages.",
    keywords: ["speech to text", "voice typing", "voice to text online", "dictation online", "hindi voice typing"],
    icon: Mic,
    howTo: [
      "Choose your language.",
      "Click Start and allow microphone access.",
      "Speak naturally — text appears in real time.",
      "Stop, edit, then copy or download the transcript.",
    ],
    features: [
      "Real-time transcription with interim results",
      "50+ languages including Hindi",
      "Continuous dictation mode",
      "Editable transcript with copy and download",
    ],
    faqs: [
      { q: "Which browsers support speech to text?", a: "Google Chrome and Microsoft Edge on desktop and Android have the best support. Safari supports it on recent versions." },
      { q: "Can I type in Hindi with my voice?", a: "Yes, select Hindi (हिन्दी) as the language and start speaking." },
      { q: "Is my voice recorded?", a: "Audio is processed by your browser's speech service; A2Tool never stores recordings." },
    ],
  },

  {
    slug: "typing-speed-test",
    category: "text",
    name: "Typing Speed Test",
    title: "Typing Speed Test – Check Your WPM & Accuracy",
    description:
      "Free typing test that measures your words per minute (WPM), accuracy and errors. Choose 15 s to 5 min, English or Hindi, easy to hard text, and track your best scores.",
    short: "Measure WPM and accuracy in English or Hindi.",
    keywords: ["typing speed test", "typing test", "wpm test", "typing test online", "hindi typing test", "words per minute test"],
    icon: Keyboard,
    isNew: true,
    howTo: [
      "Choose the duration, language and difficulty.",
      "Start typing the highlighted text — the timer begins with your first key.",
      "Watch live WPM and accuracy as you type.",
      "See your result, mistakes and personal best when time is up.",
    ],
    features: [
      "15 s, 30 s, 1, 2, 3 and 5-minute tests",
      "English and Hindi (Devanagari) passages",
      "Easy, medium and hard text, plus numbers and punctuation",
      "Live WPM, accuracy and error highlighting",
      "Personal best and recent results saved in your browser",
      "Custom text mode for practice",
    ],
    faqs: [
      { q: "How is WPM calculated?", a: "WPM = (correct characters ÷ 5) ÷ minutes. A \"word\" is counted as five characters, which is the standard used by typing tests." },
      { q: "What is a good typing speed?", a: "Around 40 WPM is average. 60–80 WPM is good for office work, and professional typists often exceed 90 WPM with 95%+ accuracy." },
      { q: "Does the test support Hindi?", a: "Yes. Choose Hindi to practise with Devanagari passages using any Hindi keyboard layout (InScript, Phonetic, etc.)." },
    ],
  },
  /* ============================ CALCULATORS ============================ */
  {
    slug: "basic-calculator",
    category: "calculator",
    name: "Basic Calculator",
    title: "Online Calculator – Free Simple Calculator",
    description:
      "Free online calculator for everyday maths: add, subtract, multiply, divide, percentages and memory. Full keyboard support and calculation history.",
    short: "Simple calculator with keyboard support and history.",
    keywords: ["online calculator", "basic calculator", "simple calculator", "free calculator"],
    icon: Calculator,
    howTo: [
      "Click the buttons or type with your keyboard.",
      "Press = or Enter to calculate.",
      "Use the history panel to reuse earlier results.",
    ],
    features: [
      "Full keyboard support",
      "Percent, sign toggle and backspace",
      "Calculation history",
      "Large readable display",
    ],
    faqs: [
      { q: "Can I use my keyboard?", a: "Yes — digits, + − * /, Enter for equals, Backspace and Escape all work." },
      { q: "Does it follow operator precedence?", a: "Yes, multiplication and division are evaluated before addition and subtraction." },
      { q: "Is my history saved?", a: "History is kept for your current session." },
    ],
  },
  {
    slug: "scientific-calculator",
    category: "calculator",
    name: "Scientific Calculator",
    title: "Scientific Calculator Online – Free Advanced Calculator",
    description:
      "Free online scientific calculator with trigonometry, logarithms, powers, roots, factorial, constants and degree/radian modes. Keyboard support included.",
    short: "Trig, logs, powers, roots and constants.",
    keywords: ["scientific calculator", "online scientific calculator", "trigonometry calculator", "log calculator"],
    icon: Sigma,
    howTo: [
      "Choose Degree or Radian mode.",
      "Enter an expression using the buttons or keyboard.",
      "Press = to evaluate.",
    ],
    features: [
      "sin, cos, tan and inverse functions",
      "log, ln, powers, roots, factorial",
      "π and e constants",
      "DEG/RAD toggle and history",
    ],
    faqs: [
      { q: "How do I switch between degrees and radians?", a: "Use the DEG/RAD toggle above the keypad." },
      { q: "How do I calculate a power?", a: "Use the xʸ button or the ^ key, e.g. 2^10 = 1024." },
      { q: "Can I enter long expressions?", a: "Yes, brackets and nested functions are supported." },
    ],
  },
  {
    slug: "percentage-calculator",
    category: "calculator",
    name: "Percentage Calculator",
    title: "Percentage Calculator – Percent Of, Change & Increase",
    description:
      "Free percentage calculator: find X% of Y, what percent X is of Y, percentage increase or decrease and percentage change. Instant answers with formulas.",
    short: "X% of Y, percent change, increase and decrease.",
    keywords: ["percentage calculator", "percent calculator", "percentage increase", "percentage change", "what percent of"],
    icon: Percent,
    popular: true,
    howTo: [
      "Pick the type of calculation.",
      "Enter the two values.",
      "Read the answer and the formula used.",
    ],
    features: [
      "X% of Y",
      "X is what % of Y",
      "Percentage increase/decrease and change",
      "Shows the formula with each result",
    ],
    faqs: [
      { q: "How do I calculate a percentage of a number?", a: "Multiply the number by the percentage and divide by 100. For example 20% of 150 = 150 × 20 / 100 = 30." },
      { q: "How is percentage change calculated?", a: "(New − Old) ÷ Old × 100. A rise from 50 to 60 is a 20% increase." },
      { q: "Can results be negative?", a: "Yes, a negative percentage change means a decrease." },
    ],
  },
  {
    slug: "gst-vat-calculator",
    category: "calculator",
    name: "GST / VAT Calculator",
    title: "GST Calculator – Add or Remove GST & VAT Online",
    description:
      "Free GST and VAT calculator: add or remove tax at 5%, 12%, 18%, 28% or any rate. See net price, tax amount, CGST/SGST split and gross total instantly.",
    short: "Add or remove GST/VAT with CGST & SGST split.",
    keywords: ["gst calculator", "vat calculator", "gst inclusive calculator", "remove gst", "cgst sgst calculator"],
    icon: ReceiptText,
    popular: true,
    howTo: [
      "Enter the amount.",
      "Choose Add GST (exclusive) or Remove GST (inclusive).",
      "Select or type the tax rate.",
      "Read net amount, tax, CGST/SGST and total.",
    ],
    features: [
      "Add and remove GST/VAT",
      "Indian GST slabs 5/12/18/28% plus custom rate",
      "CGST + SGST split",
      "Copy the breakdown",
    ],
    faqs: [
      { q: "How do I remove GST from a total?", a: "Divide the total by (1 + rate/100). For ₹1,180 at 18%: 1180 ÷ 1.18 = ₹1,000 net, ₹180 GST." },
      { q: "What are CGST and SGST?", a: "For sales within one Indian state, GST is split equally into Central GST and State GST — e.g. 18% = 9% CGST + 9% SGST." },
      { q: "Can I use it for VAT?", a: "Yes, VAT works the same way — just enter your country's VAT rate." },
    ],
  },
  {
    slug: "discount-calculator",
    category: "calculator",
    name: "Discount Calculator",
    title: "Discount Calculator – Sale Price & Savings Online",
    description:
      "Calculate the sale price after a discount, the amount you save, and stacked discounts plus tax. Free discount calculator for shopping and business.",
    short: "Final price and savings, including stacked discounts.",
    keywords: ["discount calculator", "sale price calculator", "percent off calculator", "price after discount"],
    icon: BadgePercent,
    howTo: [
      "Enter the original price.",
      "Enter the discount percentage (add a second discount if stacked).",
      "Optionally add tax.",
      "See the final price and total savings.",
    ],
    features: [
      "Percent or flat amount discounts",
      "Stacked (double) discounts",
      "Optional tax after discount",
      "Shows total saving and effective discount",
    ],
    faqs: [
      { q: "Is 20% + 10% off the same as 30% off?", a: "No. Stacked discounts multiply: 20% then 10% equals 28% off in total." },
      { q: "How do I calculate a discount?", a: "Sale price = Original × (1 − discount/100). 25% off ₹800 = ₹600." },
      { q: "Is tax applied before or after discount?", a: "Usually after. This calculator applies tax to the discounted price." },
    ],
  },
  {
    slug: "emi-calculator",
    category: "calculator",
    name: "EMI Calculator",
    title: "EMI Calculator – Home, Car & Personal Loan EMI",
    description:
      "Calculate loan EMI, total interest and total payment for home, car and personal loans. See a principal vs interest chart and a full amortization schedule.",
    short: "Loan EMI, interest and full amortization schedule.",
    keywords: ["emi calculator", "loan emi calculator", "home loan emi", "car loan emi", "personal loan calculator", "amortization schedule"],
    icon: Landmark,
    popular: true,
    howTo: [
      "Enter the loan amount.",
      "Enter the annual interest rate.",
      "Enter the tenure in years or months.",
      "Review the EMI, interest, chart and yearly schedule.",
    ],
    features: [
      "Monthly EMI, total interest and total payable",
      "Sliders and inputs for amount, rate and tenure",
      "Principal vs interest chart",
      "Year-by-year amortization schedule with CSV export",
    ],
    faqs: [
      { q: "What is the EMI formula?", a: "EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), where P is the principal, r the monthly rate and n the number of months." },
      { q: "How can I reduce my EMI?", a: "Choose a longer tenure, negotiate a lower rate, or make a larger down payment. A longer tenure increases total interest, though." },
      { q: "Does the EMI include processing fees?", a: "No, it covers only principal and interest." },
    ],
  },
  {
    slug: "age-calculator",
    category: "calculator",
    name: "Age Calculator",
    title: "Age Calculator – Exact Age in Years, Months & Days",
    description:
      "Find your exact age in years, months and days, total days lived, and a countdown to your next birthday. Calculate age on any date. Free online tool.",
    short: "Exact age, total days lived and next birthday.",
    keywords: ["age calculator", "calculate age", "date of birth calculator", "how old am i", "age in days"],
    icon: Cake,
    howTo: [
      "Enter your date of birth.",
      "Optionally change the 'age on' date.",
      "See exact age, totals and next birthday.",
    ],
    features: [
      "Age in years, months and days",
      "Total months, weeks, days and hours",
      "Next birthday countdown and weekday you were born",
      "Age on any custom date",
    ],
    faqs: [
      { q: "How is exact age calculated?", a: "We count full years, then full months, then the remaining days between the two dates, accounting for leap years." },
      { q: "Can I find age on a future date?", a: "Yes, change the 'Age on' date to any date." },
      { q: "Is my birth date stored?", a: "No, the calculation is done locally in your browser." },
    ],
  },
  {
    slug: "bmi-calculator",
    category: "calculator",
    name: "BMI Calculator",
    title: "BMI Calculator – Body Mass Index for Adults",
    description:
      "Calculate your Body Mass Index in metric or imperial units. See your BMI category, healthy weight range and how far you are from it. Free BMI calculator.",
    short: "BMI in metric or imperial with healthy weight range.",
    keywords: ["bmi calculator", "body mass index", "bmi calculator kg cm", "healthy weight calculator"],
    icon: HeartPulse,
    howTo: [
      "Choose Metric (kg/cm) or Imperial (lb/ft-in).",
      "Enter your height and weight.",
      "Read your BMI, category and healthy weight range.",
    ],
    features: [
      "Metric and imperial units",
      "WHO BMI categories with visual gauge",
      "Healthy weight range for your height",
      "BMI Prime and Ponderal index",
    ],
    faqs: [
      { q: "What is a healthy BMI?", a: "For adults, a BMI between 18.5 and 24.9 is considered healthy by the WHO." },
      { q: "How is BMI calculated?", a: "BMI = weight (kg) ÷ height (m)². For example 70 kg at 1.75 m gives 22.9." },
      { q: "Is BMI accurate for everyone?", a: "BMI is a screening tool. It does not distinguish muscle from fat, so athletes may score high while being healthy. Consult a doctor for medical advice." },
    ],
  },

  {
    slug: "sip-calculator",
    category: "calculator",
    name: "SIP Calculator",
    title: "SIP Calculator – Mutual Fund SIP Returns & Growth",
    description:
      "Calculate SIP returns, lumpsum growth and step-up SIP maturity value. See invested amount, estimated gains, inflation-adjusted value and a year-by-year growth chart.",
    short: "Estimate SIP, step-up SIP and lumpsum returns.",
    keywords: ["sip calculator", "mutual fund calculator", "sip return calculator", "step up sip calculator", "lumpsum calculator", "investment calculator"],
    icon: TrendingUp,
    isNew: true,
    howTo: [
      "Choose SIP, Lumpsum or both.",
      "Enter the monthly investment, expected annual return and time period.",
      "Optionally add a yearly step-up and inflation rate.",
      "See the maturity value, gains, chart and yearly table.",
    ],
    features: [
      "Monthly SIP, lumpsum, or SIP + lumpsum together",
      "Annual step-up (top-up) percentage",
      "Inflation-adjusted (real) value",
      "Growth chart of invested amount vs value",
      "Year-by-year table with CSV export",
      "Goal planner: SIP needed to reach a target",
    ],
    faqs: [
      { q: "How is SIP return calculated?", a: "Each monthly instalment grows at the monthly rate until the end of the period: FV = P × [((1 + r)ⁿ − 1) ÷ r] × (1 + r), with r = annual rate ÷ 12." },
      { q: "What is a step-up SIP?", a: "A step-up SIP increases your monthly instalment by a fixed percentage every year, usually in line with salary growth." },
      { q: "Are SIP returns guaranteed?", a: "No. Mutual fund returns depend on the market. This calculator gives an estimate for planning only and is not financial advice." },
    ],
  },
  /* ============================ UTILITY ============================ */
  {
    slug: "password-generator",
    category: "utility",
    name: "Password Generator",
    title: "Password Generator – Strong Random Passwords",
    description:
      "Generate strong, random passwords and passphrases with custom length, symbols, numbers and similar-character exclusion. Cryptographically secure and private.",
    short: "Strong random passwords and passphrases.",
    keywords: ["password generator", "strong password generator", "random password", "secure password generator", "passphrase generator"],
    icon: Lock,
    popular: true,
    howTo: [
      "Choose the length (8–128).",
      "Select uppercase, lowercase, numbers and symbols.",
      "Optionally exclude look-alike characters or generate a passphrase.",
      "Copy the password or generate several at once.",
    ],
    features: [
      "Uses crypto.getRandomValues for true randomness",
      "Length 4–128 with character set controls",
      "Passphrase mode with separators",
      "Bulk generate and strength/entropy meter",
    ],
    faqs: [
      { q: "What makes a strong password?", a: "At least 12–16 characters mixing upper and lower case letters, numbers and symbols, or a 4–6 word random passphrase." },
      { q: "Are generated passwords stored?", a: "No. Passwords are generated in your browser and never sent or saved anywhere." },
      { q: "Why exclude similar characters?", a: "Characters like l, 1, I, O and 0 look alike and cause typing mistakes when entering passwords manually." },
    ],
  },
  {
    slug: "password-strength-checker",
    category: "utility",
    name: "Password Strength Checker",
    title: "Password Strength Checker – How Secure Is My Password?",
    description:
      "Test how strong your password is. See entropy, estimated crack time, missing character types and tips to improve it. Checked locally — never sent anywhere.",
    short: "Entropy, crack time and tips to improve your password.",
    keywords: ["password strength checker", "how strong is my password", "password checker", "password crack time"],
    icon: KeyRound,
    howTo: [
      "Type a password into the box.",
      "Read the strength score, entropy and crack time.",
      "Follow the checklist to make it stronger.",
    ],
    features: [
      "Entropy in bits and crack-time estimate",
      "Detects common passwords, sequences and repeats",
      "Character-type checklist",
      "Show/hide toggle",
    ],
    faqs: [
      { q: "Is it safe to type my password here?", a: "Yes. The check runs entirely in your browser and nothing is transmitted. Still, avoid testing passwords you actively use on sensitive accounts." },
      { q: "What is password entropy?", a: "Entropy measures unpredictability in bits. Above 60 bits is strong; above 80 bits is very strong." },
      { q: "How long should my password be?", a: "At least 12 characters; 16+ is recommended for important accounts." },
    ],
  },
  {
    slug: "qr-code-generator",
    category: "utility",
    name: "QR Code Generator",
    title: "QR Code Generator – Free QR for URL, WiFi, Text & vCard",
    description:
      "Create free QR codes for URLs, text, WiFi, email, phone, SMS and vCards. Custom colours, size and error correction. Download PNG or SVG. No expiry.",
    short: "QR codes for links, WiFi, contacts and more.",
    keywords: ["qr code generator", "free qr code", "wifi qr code", "qr code for url", "vcard qr code"],
    icon: QrCode,
    popular: true,
    howTo: [
      "Choose the QR type (URL, Text, WiFi, Email, Phone, SMS, vCard).",
      "Fill in the details.",
      "Customise colours, size, margin and error correction.",
      "Download as PNG or SVG.",
    ],
    features: [
      "7 QR types including WiFi and vCard",
      "Foreground/background colours",
      "Size, margin and error-correction level",
      "PNG and SVG download — no expiry, no tracking",
    ],
    faqs: [
      { q: "Do these QR codes expire?", a: "No. They are static QR codes that encode your data directly, so they work forever." },
      { q: "How do I make a WiFi QR code?", a: "Choose WiFi, enter the network name, password and security type. Scanning connects the phone automatically." },
      { q: "Which error correction should I use?", a: "Use M for normal use and H if you plan to print the code small or place a logo over it." },
    ],
  },
  {
    slug: "url-shortener",
    category: "utility",
    name: "URL Shortener",
    title: "URL Shortener – Shorten Long Links Free",
    description:
      "Shorten long URLs into short, shareable links for free. Copy instantly, generate a QR code, and keep a local history of your shortened links.",
    short: "Turn long links into short shareable URLs.",
    keywords: ["url shortener", "link shortener", "shorten url", "short link", "free url shortener"],
    icon: Link2,
    howTo: [
      "Paste a long URL.",
      "Click Shorten.",
      "Copy the short link or show its QR code.",
    ],
    features: [
      "Free short links",
      "One-click copy and QR code",
      "Local history of shortened links",
    ],
    faqs: [
      { q: "Do short links expire?", a: "Links are created through a public shortening service and normally do not expire." },
      { q: "Is my history private?", a: "Your history is saved only in your browser's local storage." },
      { q: "Can I shorten any URL?", a: "Any valid http or https URL can be shortened." },
    ],
  },
  {
    slug: "online-notepad",
    category: "utility",
    name: "Online Notepad",
    title: "Online Notepad – Free Notes with Auto Save",
    description:
      "Free online notepad that auto-saves in your browser. Create multiple notes, search them, see word count, and download as TXT. No login required.",
    short: "Auto-saving notes right in your browser.",
    keywords: ["online notepad", "notepad online", "online notes", "text editor online", "auto save notepad"],
    icon: NotebookPen,
    howTo: [
      "Start typing — notes save automatically.",
      "Create, rename and switch between multiple notes.",
      "Download a note as TXT when needed.",
    ],
    features: [
      "Auto-save to local storage",
      "Multiple notes with search",
      "Word and character count",
      "Download as .txt, fullscreen distraction-free mode",
    ],
    faqs: [
      { q: "Where are my notes saved?", a: "In your browser's local storage on this device. They are not uploaded." },
      { q: "Will I lose notes if I clear browsing data?", a: "Yes — clearing site data removes them, so download important notes." },
      { q: "Do I need an account?", a: "No account or sign-up is needed." },
    ],
  },
  {
    slug: "unit-converter",
    category: "utility",
    name: "Unit Converter",
    title: "Unit Converter – Length, Weight, Temperature & More",
    description:
      "Convert units of length, weight, temperature, area, volume, speed, time and data storage instantly. Free online unit converter with all common units.",
    short: "Length, weight, temperature, area, volume and more.",
    keywords: ["unit converter", "length converter", "weight converter", "temperature converter", "cm to inches", "kg to lbs"],
    icon: Ruler,
    popular: true,
    howTo: [
      "Choose a category, e.g. Length.",
      "Pick the from and to units.",
      "Type a value — the result updates instantly.",
      "Use swap to reverse the conversion.",
    ],
    features: [
      "8 categories and 60+ units",
      "Instant two-way conversion with swap",
      "Conversion table to all units",
      "Adjustable decimal precision",
    ],
    faqs: [
      { q: "How many centimetres are in an inch?", a: "1 inch = 2.54 cm exactly." },
      { q: "How do I convert Celsius to Fahrenheit?", a: "°F = °C × 9/5 + 32. So 25 °C = 77 °F." },
      { q: "Is 1 KB 1000 or 1024 bytes?", a: "In SI units 1 kB = 1000 bytes; 1 KiB = 1024 bytes. Both are available." },
    ],
  },
  {
    slug: "currency-converter",
    category: "utility",
    name: "Currency Converter",
    title: "Currency Converter – Live Exchange Rates (USD, INR, EUR)",
    description:
      "Convert currencies with up-to-date exchange rates for 150+ currencies including USD, INR, EUR, GBP and AED. Free online currency converter.",
    short: "Daily exchange rates for 150+ currencies.",
    keywords: ["currency converter", "usd to inr", "exchange rate", "currency exchange calculator", "eur to inr"],
    icon: Coins,
    howTo: [
      "Enter the amount.",
      "Choose the from and to currencies.",
      "Read the converted amount and current rate.",
    ],
    features: [
      "150+ currencies",
      "Rates refreshed daily from a public API",
      "Swap and favourite pairs",
      "Quick multi-currency view",
    ],
    faqs: [
      { q: "How often are rates updated?", a: "Rates are fetched from a public exchange-rate API and refreshed daily." },
      { q: "Are these the rates my bank uses?", a: "No. Banks and card providers add a margin, so the rate you get may differ slightly." },
      { q: "Is it free?", a: "Yes, free with no sign-up." },
    ],
  },
  {
    slug: "stopwatch-timer",
    category: "utility",
    name: "Stopwatch & Timer",
    title: "Online Stopwatch & Countdown Timer with Alarm",
    description:
      "Free online stopwatch with lap times and a countdown timer with alarm sound and presets. Works in the background and full screen. No ads, no install.",
    short: "Stopwatch with laps and countdown timer with alarm.",
    keywords: ["online stopwatch", "countdown timer", "online timer", "timer with alarm", "lap timer"],
    icon: Timer,
    howTo: [
      "Choose Stopwatch or Timer.",
      "Start, pause, lap or reset the stopwatch.",
      "For the timer, set a time or pick a preset and press Start.",
    ],
    features: [
      "Millisecond stopwatch with laps",
      "Countdown with presets and alarm sound",
      "Keyboard shortcuts (Space, L, R)",
      "Title bar shows remaining time",
    ],
    faqs: [
      { q: "Does the timer keep running in another tab?", a: "Yes, it uses real clock time so it stays accurate even in the background." },
      { q: "Will an alarm sound?", a: "Yes, a beep plays when the countdown reaches zero." },
      { q: "Are there keyboard shortcuts?", a: "Space starts/pauses, L records a lap and R resets." },
    ],
  },
  {
    slug: "date-time-tools",
    category: "utility",
    name: "Date & Time Calculator",
    title: "Date Calculator – Days Between Dates & Add Days",
    description:
      "Calculate days between two dates, add or subtract days, weeks and months, count working days and convert time zones. Free online date & time tools.",
    short: "Days between dates, add/subtract days, time zones.",
    keywords: ["date calculator", "days between dates", "add days to date", "working days calculator", "time zone converter"],
    icon: CalendarDays,
    howTo: [
      "Pick a tool: Difference, Add/Subtract or Time zones.",
      "Enter the dates or time.",
      "Read the result instantly.",
    ],
    features: [
      "Duration between dates in days, weeks, months and years",
      "Business-day count (excluding weekends)",
      "Add or subtract days, weeks, months, years",
      "World time zone converter",
    ],
    faqs: [
      { q: "Is the end date included?", a: "You can choose to include the end date with a checkbox." },
      { q: "How are working days counted?", a: "Saturdays and Sundays are excluded. Public holidays are not excluded." },
      { q: "Does it handle leap years?", a: "Yes, all calculations use real calendar dates." },
    ],
  },
  {
    slug: "epoch-converter",
    category: "utility",
    name: "Epoch / Unix Timestamp Converter",
    title: "Epoch Converter – Unix Timestamp to Date & Back",
    description:
      "Convert Unix epoch timestamps (seconds or milliseconds) to human-readable dates in UTC and local time, and dates back to timestamps. Live current epoch.",
    short: "Unix timestamp ⇄ human date, seconds or milliseconds.",
    keywords: ["epoch converter", "unix timestamp converter", "timestamp to date", "date to timestamp", "current epoch time"],
    icon: Hash,
    howTo: [
      "Paste a timestamp — seconds or milliseconds are detected automatically.",
      "See the date in UTC, local time, ISO 8601 and relative time.",
      "Or pick a date and time to get its timestamp.",
    ],
    features: [
      "Live current Unix time",
      "Auto-detects seconds, milliseconds, microseconds",
      "UTC, local, ISO 8601 and RFC 2822 output",
      "Date → timestamp conversion",
    ],
    faqs: [
      { q: "What is a Unix timestamp?", a: "The number of seconds since 1 January 1970 00:00:00 UTC (the Unix epoch)." },
      { q: "Seconds or milliseconds?", a: "10-digit values are seconds; 13-digit values are milliseconds (used by JavaScript)." },
      { q: "What is the year 2038 problem?", a: "32-bit systems store timestamps as signed integers that overflow on 19 January 2038. Modern 64-bit systems are unaffected." },
    ],
  },
  {
    slug: "base64-encoder-decoder",
    category: "utility",
    name: "Base64 Encoder / Decoder",
    title: "Base64 Encode & Decode Online – Text and Files",
    description:
      "Encode text or files to Base64 and decode Base64 back to text or files. Supports UTF-8, URL-safe Base64 and data URIs. Free, fast and private.",
    short: "Encode and decode Base64 text and files.",
    keywords: ["base64 encode", "base64 decode", "base64 converter", "image to base64", "base64 to text"],
    icon: Binary,
    howTo: [
      "Choose Encode or Decode.",
      "Paste text or upload a file.",
      "Copy the result or download the decoded file.",
    ],
    features: [
      "Full UTF-8 support (emoji, Hindi, etc.)",
      "URL-safe Base64 option",
      "File to Base64 / data URI",
      "Decode Base64 back to downloadable file",
    ],
    faqs: [
      { q: "Is Base64 encryption?", a: "No. Base64 is an encoding, not encryption — anyone can decode it." },
      { q: "Why does Base64 make data larger?", a: "Base64 represents 3 bytes with 4 characters, so encoded data is about 33% larger." },
      { q: "What is URL-safe Base64?", a: "It replaces + and / with - and _ and drops padding so the string can be used in URLs." },
    ],
  },
  {
    slug: "json-formatter",
    category: "utility",
    name: "JSON Formatter & Validator",
    title: "JSON Formatter & Validator – Beautify JSON Online",
    description:
      "Format, beautify, validate and minify JSON online. Find syntax errors with line numbers, sort keys, choose indentation and download. Free JSON viewer.",
    short: "Beautify, validate and minify JSON with error lines.",
    keywords: ["json formatter", "json validator", "json beautifier", "format json online", "json minify"],
    icon: Braces,
    popular: true,
    howTo: [
      "Paste JSON or upload a .json file.",
      "Click Format, Minify or Validate.",
      "Fix any error shown with its line and column.",
      "Copy or download the result.",
    ],
    features: [
      "Beautify with 2/4 spaces or tabs",
      "Minify and sort keys",
      "Error position with line and column",
      "Stats: size, keys, depth",
    ],
    faqs: [
      { q: "Why is my JSON invalid?", a: "Common causes are trailing commas, single quotes instead of double quotes, and unquoted keys. The error message shows the exact position." },
      { q: "Is my JSON sent to a server?", a: "No, parsing and formatting happen in your browser." },
      { q: "Can it handle large files?", a: "Yes, files of several megabytes format in a fraction of a second on modern devices." },
    ],
  },
  {
    slug: "json-to-csv",
    category: "utility",
    name: "JSON ⇄ CSV Converter",
    title: "JSON to CSV Converter – and CSV to JSON Online",
    description:
      "Convert JSON arrays to CSV and CSV back to JSON online. Flattens nested objects, supports custom delimiters and previews data as a table. Free download.",
    short: "Convert JSON to CSV and CSV to JSON with table preview.",
    keywords: ["json to csv", "csv to json", "convert json to excel", "json csv converter"],
    icon: Sheet,
    howTo: [
      "Choose JSON → CSV or CSV → JSON.",
      "Paste data or upload a file.",
      "Set delimiter and options.",
      "Preview the table and download.",
    ],
    features: [
      "Two-way conversion",
      "Nested object flattening",
      "Comma, semicolon, tab and pipe delimiters",
      "Table preview and file download",
    ],
    faqs: [
      { q: "Can I open the CSV in Excel?", a: "Yes. The CSV opens in Excel, Google Sheets and Numbers." },
      { q: "How are nested objects handled?", a: "Nested keys are flattened with dot notation, e.g. address.city." },
      { q: "What JSON shape is expected?", a: "An array of objects works best; a single object is treated as one row." },
    ],
  },
  {
    slug: "code-minifier",
    category: "utility",
    name: "HTML / CSS / JS Minifier",
    title: "Minify HTML, CSS & JavaScript Online – Code Minifier",
    description:
      "Minify HTML, CSS and JavaScript online to reduce file size and speed up your website. See bytes saved, copy or download the minified code. Free tool.",
    short: "Minify HTML, CSS and JavaScript to speed up sites.",
    keywords: ["code minifier", "minify css", "minify javascript", "minify html", "js minifier online"],
    icon: FileCode,
    howTo: [
      "Choose HTML, CSS or JavaScript.",
      "Paste your code.",
      "Click Minify.",
      "Copy or download the result.",
    ],
    features: [
      "HTML, CSS and JS support",
      "Removes comments and whitespace safely",
      "Shows original vs minified size",
      "Copy and download",
    ],
    faqs: [
      { q: "Does minifying change how code works?", a: "No, minification removes only characters that are not needed, like comments and whitespace." },
      { q: "How much smaller will my files be?", a: "Typically 20–60%, depending on how many comments and spaces the original contains." },
      { q: "Should I keep the original?", a: "Yes, always edit the readable original and minify for production." },
    ],
  },
  {
    slug: "color-converter-picker",
    category: "utility",
    name: "Color Converter & Picker",
    title: "Color Converter – HEX to RGB, HSL & CMYK + Picker",
    description:
      "Convert colors between HEX, RGB, HSL, HSV and CMYK, pick colors visually, check WCAG contrast and generate shades and tints. Free color tool for designers.",
    short: "HEX, RGB, HSL, CMYK conversion, shades and contrast.",
    keywords: ["color converter", "hex to rgb", "rgb to hex", "color picker", "contrast checker"],
    icon: Palette,
    howTo: [
      "Pick a color or type any HEX/RGB/HSL value.",
      "Copy the value in the format you need.",
      "Check contrast and use generated shades.",
    ],
    features: [
      "HEX, RGB, HSL, HSV and CMYK",
      "Visual color picker",
      "Tints and shades palette",
      "WCAG contrast check on white and black",
    ],
    faqs: [
      { q: "How do I convert HEX to RGB?", a: "Split the HEX into three pairs and convert each from base 16: #4F46E5 → rgb(79, 70, 229)." },
      { q: "What is a good contrast ratio?", a: "WCAG AA requires 4.5:1 for normal text and 3:1 for large text." },
      { q: "Why is CMYK approximate?", a: "CMYK depends on the printer profile; screen conversions are approximations." },
    ],
  },
  {
    slug: "text-encrypt-decrypt",
    category: "utility",
    name: "Text Encrypt / Decrypt",
    title: "Encrypt & Decrypt Text Online – AES-256 Encryption",
    description:
      "Encrypt and decrypt text with a password using AES-256-GCM in your browser. Share secret messages safely. Nothing is uploaded or stored.",
    short: "AES-256 password encryption for secret messages.",
    keywords: ["encrypt text", "decrypt text", "aes encryption online", "text encryption", "password protect text"],
    icon: ShieldCheck,
    howTo: [
      "Enter your message and a strong password.",
      "Click Encrypt and share the encrypted text.",
      "The recipient pastes it, enters the same password and clicks Decrypt.",
    ],
    features: [
      "AES-256-GCM with PBKDF2 key derivation",
      "Web Crypto API — runs locally",
      "Copy and download output",
    ],
    faqs: [
      { q: "How secure is this?", a: "AES-256-GCM is an industry-standard cipher. Security depends on your password, so use a long, unique one." },
      { q: "What if I forget the password?", a: "The text cannot be recovered. There is no backdoor." },
      { q: "Is the message sent to a server?", a: "No, encryption and decryption happen entirely in your browser." },
    ],
  },
  {
    slug: "file-compressor",
    category: "utility",
    name: "File Compressor (ZIP)",
    title: "Create ZIP File Online – Compress Files to ZIP",
    description:
      "Compress multiple files into a ZIP archive online. Choose compression level, see the size saved and download instantly. Files never leave your device.",
    short: "Bundle and compress files into a ZIP archive.",
    keywords: ["zip file online", "compress files", "create zip", "file compressor", "zip maker"],
    icon: FileArchive,
    howTo: [
      "Add files by dropping them or browsing.",
      "Choose the compression level and ZIP name.",
      "Click Create ZIP and download.",
    ],
    features: [
      "Multiple files of any type",
      "Compression levels 0–9",
      "Shows original vs compressed size",
      "Runs locally — no upload",
    ],
    faqs: [
      { q: "Why didn't my JPG or MP4 get smaller?", a: "Images, videos and PDFs are already compressed, so ZIP can't shrink them much. Text, documents and code compress well." },
      { q: "Is there a size limit?", a: "No fixed limit; it depends on your device's memory." },
      { q: "Can I open the ZIP on any computer?", a: "Yes, Windows, macOS, Linux, Android and iOS all open ZIP files natively." },
    ],
  },
  {
    slug: "file-converter",
    category: "utility",
    name: "File Converter",
    title: "File Converter – TXT, DOCX, PDF, HTML & Markdown",
    description:
      "Convert documents between TXT, DOCX, PDF, HTML and Markdown online. Fast, free and private — conversion happens in your browser with no upload.",
    short: "Convert between TXT, DOCX, PDF, HTML and Markdown.",
    keywords: ["file converter", "txt to pdf", "txt to docx", "markdown to html", "document converter"],
    icon: FileType,
    howTo: [
      "Upload a TXT, MD, HTML or DOCX file (or paste text).",
      "Choose the output format.",
      "Click Convert and download.",
    ],
    features: [
      "TXT, Markdown, HTML, DOCX and PDF output",
      "Paste text or upload a file",
      "Preview before download",
      "No upload — private",
    ],
    faqs: [
      { q: "Can I convert PDF to Word?", a: "PDF input is not supported yet; you can convert text, Markdown, HTML and DOCX into PDF and other formats." },
      { q: "Is formatting preserved?", a: "Headings, paragraphs and lists are kept. Complex layouts may be simplified." },
      { q: "Are my files uploaded?", a: "No, files are processed in your browser." },
    ],
  },
  {
    slug: "uuid-generator",
    category: "utility",
    name: "UUID / GUID Generator",
    title: "UUID Generator – Random v4 & v1 UUID / GUID",
    description:
      "Generate random UUID v4 and time-based v1 GUIDs in bulk. Choose uppercase, braces or no hyphens, validate UUIDs and copy or download the list.",
    short: "Bulk UUID v4/v1 with format options.",
    keywords: ["uuid generator", "guid generator", "uuid v4", "random uuid", "generate guid"],
    icon: Fingerprint,
    howTo: [
      "Choose the version (v4 random or v1 time-based).",
      "Set how many to generate and the format.",
      "Copy all or download as a text file.",
    ],
    features: [
      "v4 (random) and v1 (time-based)",
      "Bulk generation up to 1000",
      "Uppercase, braces, no-hyphen formats",
      "UUID validator",
    ],
    faqs: [
      { q: "What's the difference between UUID and GUID?", a: "They are the same thing; GUID is Microsoft's name for a UUID." },
      { q: "Can two UUID v4 values collide?", a: "In practice, no — there are 2¹²² possible v4 UUIDs." },
      { q: "Which version should I use?", a: "v4 is the standard choice for random unique IDs." },
    ],
  },
  {
    slug: "phone-number",
    category: "utility",
    name: "Phone Number Lookup",
    title: "Phone Number Lookup – Country, Format & Validity",
    description:
      "Check any phone number's country, international dialing format and validity, and see the country on a map. Free online phone number lookup tool.",
    short: "Find a number's country, format and validity.",
    keywords: ["phone number lookup", "phone number country", "phone number location", "international dialing code", "validate phone number"],
    icon: Phone,
    howTo: [
      "Select the country code or type a number with + prefix.",
      "Click Look up.",
      "See the country, formatted number and map.",
    ],
    features: [
      "Country detection from dialing code",
      "International and E.164 formatting",
      "Basic length validation",
      "Country map view",
    ],
    faqs: [
      { q: "Can this show a person's live location?", a: "No. No public tool can track a person's live location from a phone number. This tool identifies the country and format of a number only." },
      { q: "What is E.164 format?", a: "The international standard: + followed by country code and number with no spaces, e.g. +919876543210." },
      { q: "Is the lookup private?", a: "Yes, the number is analysed in your browser." },
    ],
  },
  {
    slug: "merge-pdf",
    category: "utility",
    name: "Merge PDF",
    title: "Merge PDF – Combine PDF Files Online Free",
    description:
      "Combine multiple PDF files into one. Reorder files, choose page ranges, rotate and add images. Merged in your browser — your PDFs are never uploaded.",
    short: "Combine PDFs, pick pages and reorder.",
    keywords: ["merge pdf", "combine pdf", "join pdf", "merge pdf files", "pdf merger", "combine pdf online"],
    icon: Combine,
    isNew: true,
    howTo: [
      "Add two or more PDF files (you can add images too).",
      "Put the files in order with the arrows.",
      "Optionally enter page ranges like 1-3, 5 for any file and rotate it.",
      "Click Merge PDF and download the combined file.",
    ],
    features: [
      "Merge unlimited PDFs and images into one file",
      "Reorder files and choose page ranges per file",
      "Rotate pages by 90°, 180° or 270°",
      "Shows page counts and final size",
      "Set the output file name and document title",
      "Private — merging happens on your device",
    ],
    faqs: [
      { q: "Is it safe to merge confidential PDFs here?", a: "Yes. Files are read and merged in your browser; nothing is uploaded to a server." },
      { q: "Can I merge password-protected PDFs?", a: "Encrypted PDFs can't be merged. Remove the password in your PDF reader first, then add the file again." },
      { q: "Can I choose specific pages?", a: "Yes. Type a page range for any file, such as 1-3, 7, 10-12. Leave it empty to include all pages." },
    ],
  },
  {
    slug: "hash-generator",
    category: "utility",
    name: "Hash Generator",
    title: "Hash Generator – MD5, SHA-1, SHA-256, SHA-512",
    description:
      "Generate MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes and HMACs of text or files. Compare checksums to verify downloads. Runs privately in your browser.",
    short: "MD5, SHA and HMAC for text and files.",
    keywords: ["hash generator", "md5 generator", "sha256 generator", "sha256 hash", "checksum calculator", "file hash", "hmac generator"],
    icon: FileKey,
    isNew: true,
    howTo: [
      "Type or paste text, or choose a file.",
      "All hashes (MD5, SHA-1, SHA-256, SHA-384, SHA-512) appear instantly.",
      "Optionally enter a secret key to get HMAC values.",
      "Paste an expected checksum to verify a match.",
    ],
    features: [
      "MD5, SHA-1, SHA-256, SHA-384 and SHA-512 at once",
      "Hash text or files of any size",
      "HMAC with a secret key",
      "Hex (lower/upper) or Base64 output",
      "Checksum compare to verify downloads",
      "Nothing is uploaded",
    ],
    faqs: [
      { q: "Which hash should I use?", a: "Use SHA-256 or SHA-512 for anything security-related. MD5 and SHA-1 are broken for security but still common for file checksums." },
      { q: "Can a hash be reversed?", a: "No. Hashes are one-way. Weak passwords can be guessed, though, so never rely on plain MD5/SHA for storing passwords." },
      { q: "How do I verify a download?", a: "Choose the downloaded file, then paste the checksum from the publisher's website into the compare box. A green match means the file is intact." },
    ],
  },
];

/* ============================ HELPERS ============================ */

export const toolPath = (t: Pick<Tool, "category" | "slug">) =>
  `${CATEGORIES[t.category].path}${t.slug}/`;

export const toolUrl = (t: Pick<Tool, "category" | "slug">) => `${SITE.url}${toolPath(t)}`;

export function getTool(category: CategoryKey, slug: string): Tool {
  const t = TOOLS.find((x) => x.category === category && x.slug === slug);
  if (!t) throw new Error(`Unknown tool ${category}/${slug}`);
  return t;
}

export const toolsIn = (category: CategoryKey) => TOOLS.filter((t) => t.category === category);

export function relatedTools(tool: Tool, count = 6): Tool[] {
  const same = TOOLS.filter((t) => t.category === tool.category && t.slug !== tool.slug);
  const others = TOOLS.filter((t) => t.category !== tool.category && t.popular);
  return [...same, ...others].slice(0, count);
}
