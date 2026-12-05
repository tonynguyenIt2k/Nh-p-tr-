import { ConditionAtPurchase, ProductType } from '../types';
import { POLICY_DATABASE } from '../data/policyData';
import { parseSmartDate, parseSmartPrice } from './pasteParser';

export interface ProductClassificationResult {
  category: ProductType | null;
  matchedLabel: string | null;
  condition: ConditionAtPurchase | null;
  cleanProductName: string;
  detectedDate: string | null;
  detectedPrice: number | null;
}

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractPriceFromProductLine(raw: string): number | null {
  // Match explicit formatted currency (e.g. 26.990.000đ, 26,990,000, 26.5tr, 25 triệu)
  // Avoid matching storage sizes (128GB, 256GB, 512GB) or years (2026)
  const explicitMatch = raw.match(
    /(?:^|[^\d])(\d{1,3}(?:[.,]\d{3}){2,3}\s*(?:đ|d|vnd|vnđ)?|\d+(?:[.,]\d+)?\s*(?:tr|triệu|trieu)\b|\d{7,9}\s*(?:đ|d|vnd|vnđ)?)(?=$|[^\d])/i
  );
  if (!explicitMatch) return null;
  const parsed = parseSmartPrice(explicitMatch[1]);
  return parsed && parsed >= 100_000 ? parsed : null;
}

function extractDateFromProductLine(raw: string): string | null {
  const dateMatch = raw.match(/\d{1,2}[/\-.]\d{1,2}[/\-.]\d{4}|\d{4}[/\-.]\d{1,2}[/\-.]\d{1,2}/);
  if (!dateMatch) return null;
  return parseSmartDate(dateMatch[0]);
}

function extractCleanProductName(raw: string): string {
  let cleaned = raw
    .replace(/\r?\n/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim();

  // Strip trailing invoice fields if user pasted a full POS line
  cleaned = cleaned
    .replace(/\s*[-|•]\s*(?:ngay\s*mua|ngày\s*mua|gia\s*hd|giá\s*hđ|gia\s*mua|giá\s*mua|gia\s*ban|giá\s*bán|imei|serial|sn)\s*:?.*$/i, '')
    .replace(/\s*[-|•]\s*\d{1,3}(?:[.,]\d{3}){2,3}\s*(?:đ|d|vnd|vnđ)?\s*$/i, '')
    .trim();

  return cleaned || raw.trim();
}

export function classifyProductFromText(
  rawText: string,
  fallbackPrice?: number
): ProductClassificationResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      category: null,
      matchedLabel: null,
      condition: null,
      cleanProductName: '',
      detectedDate: null,
      detectedPrice: null,
    };
  }

  const detectedDate = extractDateFromProductLine(trimmed);
  const detectedPrice = extractPriceFromProductLine(trimmed);
  const cleanProductName = extractCleanProductName(trimmed);
  const norm = normalizeVietnamese(cleanProductName);
  const effectivePrice = detectedPrice || fallbackPrice || 0;

  // 1. Detect condition (Mới / Cũ)
  let condition: ConditionAtPurchase | null = null;
  if (
    /\b(cu dep|cu tray|cu xuoc|may cu|hang cu|cu\s*9\d%|likenew|like new|da kich hoat|trung bay|secondhand|2nd|used|doi bao hanh|cu)\b/.test(
      norm
    )
  ) {
    condition = 'used';
  } else if (/\b(nguyen seal|chua kich hoat|hang moi|may moi|brand new)\b/.test(norm)) {
    condition = 'new';
  }

  // 2. Detect category with strict priority order
  let category: ProductType | null = null;

  // Priority A: Official & Extended Warranties (must come before device names like "AppleCare+ iPhone 16")
  if (/\b(apple\s*care\+?|samsung\s*care\+?|care\+)\b/.test(norm)) {
    category = 'applecare_samsungcare';
  } else if (
    /\b(bhmr|bhmk|bao hanh mo rong|bao hanh roi vo|bao hanh vip|1 doi 1 vip|goi bao hanh|s24\+|s-vip)\b/.test(
      norm
    ) &&
    /(bao hanh|bhmr|bhmk|roi vo)/.test(norm)
  ) {
    category = 'extended_warranty_cps';
  }
  // Priority B: Accessories (must come before phone/watch/tablet names like "Ốp lưng iPhone 16", "Dây đeo Apple Watch")
  else if (
    /\b(op lung|bao da|kinh cuong luc|cuong luc|dan man hinh|dan camera|mieng dan|cap sac|cu sac|bo sac|sac nhanh|sac du phong|pin du phong|sac khong day|de sac|adapter sac|hub chuyen|cong chuyen|the nho|usb|o cung|ssd|hdd|chuot|mouse|ban phim|keyboard|lot chuot|balo|tui chong soc|tui dung|gia do|ke do|gay chup|gimbal|micro|webcam|apple pencil|but cam ung|s pen|spen|day deo|airtag|smarttag|phu kien|quat tan nhiet|magic keyboard|magic mouse|magic trackpad)\b/.test(
      norm
    )
  ) {
    const isLikelyOver1M =
      effectivePrice >= 1_000_000 ||
      (effectivePrice === 0 &&
        /\b(apple pencil|magic keyboard|magic mouse|magic trackpad|gimbal|mx master|ban phim co|o cung|ssd|hdd)\b/.test(
          norm
        ));
    category = isLikelyOver1M ? 'acc_over_1m' : 'acc_under_1m';
  }
  // Priority C: AirPods (before general audio & Apple)
  else if (/\b(airpods?|air\s*pod)\b/.test(norm)) {
    category = 'airpods';
  }
  // Priority D: Watches (Apple Watch -> Galaxy Watch -> General Smartwatch)
  else if (/\b(apple\s*watch|aw\s*(se|s\d|ultra|series))\b/.test(norm)) {
    category = 'apple_watch';
  } else if (/\b(galaxy\s*watch|samsung\s*watch|watch\s*ultra\s*samsung)\b/.test(norm)) {
    category = 'galaxy_watch';
  } else if (
    /\b(dong ho thong minh|smartwatch|smart watch|garmin|forerunner|fenix|instinct|venu|epix|amazfit|coros|huawei watch|xiaomi watch|redmi watch|mi band|smart band|galaxy fit|oppo watch|beu|kieslect|myalo|kidcare|dong ho dinh vi|vong deo tay thong minh)\b/.test(
      norm
    )
  ) {
    category = 'smartwatch_general';
  }
  // Priority E: TV (before generic brands like Samsung/LG/Sony/Xiaomi)
  else if (/\b(tivi|smart tv|google tv|android tv|oled tv|qled tv|tv\s*\d{2}\s*(inch|"))\b/.test(norm)) {
    category = 'tv';
  }
  // Priority F: Smarthome & Appliances (before Xiaomi/Samsung/LG)
  else if (
    /\b(robot hut bui|may hut bui|roborock|dreame|ecovacs|camera|imou|ezviz|tapo|may loc khong khi|khoa cua|khoa dien tu|den thong minh|can dien tu|ban chai dien|may tam nuoc|noi chien|quat thong minh|may say toc|dyson|o cam thong minh|smarthome|nha thong minh|may ep|may xay|ban ui|may giat|tu lanh|dieu hoa|may lanh)\b/.test(
      norm
    )
  ) {
    category = 'smarthome';
  }
  // Priority G: Premium Audio (Speakers & Headphones)
  else if (
    /\b(loa|tai nghe|headphone|earphone|earbud|buds|freebuds|marshall|jbl|bose|harman kardon|sennheiser|bang & olufsen|b&o|beats|jabra|shokz|klipsch|sonos|devialet|audio-technica|edifier|soundcore|soundpeats|wh-1000|wf-1000|sony ult|sony linkbuds|airpods)\b/.test(
      norm
    )
  ) {
    category = 'premium_audio';
  }
  // Priority H: PC / All-in-One / Printer (before MacBook/Monitor)
  else if (
    /\b(may in|printer|canon lbp|hp laserjet|brother hl|epson|all in one|all-in-one|\baio\b|imac|mac mini|mac studio|mac pro|pc gaming|pc cps|pc van phong|bo pc|may tinh de ban|case pc)\b/.test(
      norm
    )
  ) {
    category = 'pc_aio_printer';
  }
  // Priority I: Monitors (exclude laptops mentioning screen size)
  else if (
    !/\b(laptop|macbook|thinkpad|vivobook|zenbook|ideapad|legion|rog|tuf|pavilion|inspiron|xps|surface)\b/.test(
      norm
    ) &&
    /\b(man hinh|monitor|ultragear|ultrasharp|odyssey|studio display|proart|viewsonic|benq|aoc|hkc|dahua\s*lm|e-dra\s*egm)\b/.test(
      norm
    )
  ) {
    category = 'monitor';
  }
  // Priority J: iPhone & iPad
  else if (/\b(iphone|ip\s*\d{1,2}|ipad)\b/.test(norm)) {
    category = 'iphone_ipad';
  }
  // Priority K: Other Phones, Tablets, Laptops & MacBooks
  else if (
    /\b(macbook|laptop|notebook|surface|thinkpad|ideapad|legion|yogabook|vivobook|zenbook|rog|tuf|inspiron|latitude|vostro|xps|alienware|pavilion|envy|spectre|victus|omen|elitebook|probook|nitro|predator|aspire|swift|modern|prestige|katana|cyborg|lg gram|samsung|galaxy|xiaomi|redmi|poco|oppo|reno|find x|find n|vivo|iqoo|realme|honor|tecno|nubia|redmagic|oneplus|pixel|xperia|nothing phone|infinix|nokia|motorola|masstel|bphone|dien thoai|smartphone|may tinh bang|tablet|xiaomi pad|huawei matepad|lenovo tab)\b/.test(
      norm
    )
  ) {
    category = 'phone_laptop_mac';
  }

  const matchedLabel = category ? POLICY_DATABASE[category].shortName : null;

  return {
    category,
    matchedLabel,
    condition,
    cleanProductName,
    detectedDate,
    detectedPrice,
  };
}
