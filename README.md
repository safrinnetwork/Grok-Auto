# Grok Auto Generator v2.0

> Automate image & video generation from Grok.com
>
> **Made by [Mostech](https://github.com/safrinnetwork)**

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Export cookies from browser (Firefox)
#    - Login ke https://grok.com
#    - Export cookies dengan Cookie Quick Manager
#    - Simpan sebagai cookies-grok-com.txt

# 3. Convert cookies
node convert-cookies.js cookies-grok-com.txt cookies.json

# 4. Run
node grok-auto.js image   # Generate images
node grok-auto.js video   # Generate videos
node grok-auto.js test    # Test login
```

## File Structure

```
grok-auto/
├── grok-auto.js        # Main script
├── convert-cookies.js  # Cookie converter
├── prompts.txt         # Your prompts (one per line)
├── cookies.json        # Puppeteer cookies (created)
└── downloads/          # Output folder
```

## Configuration

Edit `prompts.txt` - one prompt per line:
```
A beautiful sunset over mountains
Cute cat in space
# Lines starting with # are ignored
```

## Output

- **Images**: `downloads/grok-*.jpg` (784×1168 px)
- **Videos**: `downloads/grok-video-*.mp4`

## Requirements

- Node.js 18+
- Google Chrome
- Grok Premium account

## License

MIT
