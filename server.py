"""CalcEquator Universal Video Downloader Backend (FastAPI + yt-dlp + FFmpeg).

Provides:
- POST /api/fetch-info : Validates URL, auto-detects platform, extracts metadata & quality choices.
- GET  /api/download   : Streams selected video/MP3 format via yt-dlp + FFmpeg merge, cleaning temp files.
- GET  /api/health     : Health check reporting yt-dlp & FFmpeg availability.
- Static file serving for the CalcEquator frontend when run locally.
"""

from __future__ import annotations

import asyncio
import html as html_lib
import ipaddress
import json
import mimetypes
import os
import re
import shutil
import socket
import tempfile
import threading
import time
import urllib.parse
from collections import deque
from contextlib import asynccontextmanager
from html.parser import HTMLParser
from pathlib import Path
from typing import Any, Callable, Deque, Dict, List, Optional, Tuple

import requests
import yt_dlp
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from starlette.background import BackgroundTask

BASE_DIR = Path(__file__).resolve().parent
TEMP_DIR_PREFIX = "calcequator_dl_"
MAX_URL_LENGTH = 2048
FETCH_TIMEOUT_SEC = 40.0
DOWNLOAD_PREP_TIMEOUT_SEC = 240.0
STREAM_CHUNK_SIZE = 256 * 1024  # 256 KB
BROWSER_USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)

WINDOWS_RESERVED_NAMES = {
    "CON", "PRN", "AUX", "NUL",
    *(f"COM{i}" for i in range(1, 10)),
    *(f"LPT{i}" for i in range(1, 10)),
}

# Domain -> Platform metadata registry covering all 20+ supported platforms
PLATFORM_RULES: List[Dict[str, Any]] = [
    {"id": "youtube", "name": "YouTube", "category": "Long Video", "icon": "fa-brands fa-youtube", "color": "rose", "domains": ("youtube.com", "youtu.be", "youtube-nocookie.com"), "extractors": ("youtube",)},
    {"id": "instagram", "name": "Instagram", "category": "Short Video & Social", "icon": "fa-brands fa-instagram", "color": "pink", "domains": ("instagram.com", "instagr.am", "ddinstagram.com"), "extractors": ("instagram",)},
    {"id": "facebook", "name": "Facebook", "category": "Short Video & Social", "icon": "fa-brands fa-facebook", "color": "sky", "domains": ("facebook.com", "fb.watch", "fb.com"), "extractors": ("facebook",)},
    {"id": "twitter", "name": "X (Twitter)", "category": "Short Video & Social", "icon": "fa-brands fa-x-twitter", "color": "slate", "domains": ("x.com", "twitter.com", "fxtwitter.com", "vxtwitter.com", "fixupx.com"), "extractors": ("twitter",)},
    {"id": "tiktok", "name": "TikTok", "category": "Short Video & Social", "icon": "fa-brands fa-tiktok", "color": "cyan", "domains": ("tiktok.com", "vm.tiktok.com", "vt.tiktok.com"), "extractors": ("tiktok",), "note": "No watermark format prioritized when available"},
    {"id": "snapchat", "name": "Snapchat", "category": "Short Video & Social", "icon": "fa-brands fa-snapchat", "color": "amber", "domains": ("snapchat.com", "t.snapchat.com"), "extractors": ("snapchat",)},
    {"id": "threads", "name": "Threads", "category": "Short Video & Social", "icon": "fa-brands fa-threads", "color": "slate", "domains": ("threads.net", "threads.com"), "extractors": ("threads",)},
    {"id": "dailymotion", "name": "Dailymotion", "category": "Long Video", "icon": "fa-solid fa-play", "color": "sky", "domains": ("dailymotion.com", "dai.ly"), "extractors": ("dailymotion",)},
    {"id": "vimeo", "name": "Vimeo", "category": "Long Video", "icon": "fa-brands fa-vimeo-v", "color": "sky", "domains": ("vimeo.com", "player.vimeo.com"), "extractors": ("vimeo",)},
    {"id": "rumble", "name": "Rumble", "category": "Long Video", "icon": "fa-solid fa-video", "color": "emerald", "domains": ("rumble.com",), "extractors": ("rumble",)},
    {"id": "bilibili", "name": "Bilibili", "category": "Long Video", "icon": "fa-solid fa-tv", "color": "sky", "domains": ("bilibili.com", "b23.tv"), "extractors": ("bilibili",)},
    {"id": "pinterest", "name": "Pinterest", "category": "Discovery & Community", "icon": "fa-brands fa-pinterest", "color": "rose", "domains": ("pinterest.com", "pin.it", "pinterest.ca", "pinterest.co.uk", "pinterest.in", "pinterest.de", "pinterest.fr"), "extractors": ("pinterest",)},
    {"id": "reddit", "name": "Reddit", "category": "Discovery & Community", "icon": "fa-brands fa-reddit-alien", "color": "orange", "domains": ("reddit.com", "redd.it", "v.redd.it"), "extractors": ("reddit",), "note": "Video + Audio streams merged automatically"},
    {"id": "linkedin", "name": "LinkedIn", "category": "Discovery & Community", "icon": "fa-brands fa-linkedin", "color": "sky", "domains": ("linkedin.com", "lnkd.in"), "extractors": ("linkedin",)},
    {"id": "tumblr", "name": "Tumblr", "category": "Discovery & Community", "icon": "fa-brands fa-tumblr", "color": "indigo", "domains": ("tumblr.com", "tmblr.co"), "extractors": ("tumblr",)},
    {"id": "sharechat", "name": "ShareChat", "category": "Regional & Live Clips", "icon": "fa-solid fa-share-nodes", "color": "amber", "domains": ("sharechat.com",), "extractors": ("sharechat",)},
    {"id": "moj", "name": "Moj", "category": "Regional & Live Clips", "icon": "fa-solid fa-clapperboard", "color": "amber", "domains": ("mojapp.in", "moj.onelink.me"), "extractors": ("moj",)},
    {"id": "josh", "name": "Josh", "category": "Regional & Live Clips", "icon": "fa-solid fa-fire", "color": "orange", "domains": ("myjosh.in", "share.myjosh.in"), "extractors": ("josh",)},
    {"id": "twitch", "name": "Twitch", "category": "Regional & Live Clips", "icon": "fa-brands fa-twitch", "color": "purple", "domains": ("twitch.tv", "clips.twitch.tv"), "extractors": ("twitch",)},
    {"id": "kick", "name": "Kick", "category": "Regional & Live Clips", "icon": "fa-solid fa-k", "color": "emerald", "domains": ("kick.com",), "extractors": ("kick",)},
]

FALLBACK_HTML_PLATFORMS = {"threads", "sharechat", "moj", "josh"}


def resolve_ffmpeg_path() -> Optional[str]:
    """Locate ffmpeg binary from system PATH or bundled imageio-ffmpeg package."""
    which_exe = shutil.which("ffmpeg")
    if which_exe and os.path.isfile(which_exe):
        return which_exe
    try:
        import imageio_ffmpeg  # type: ignore

        exe = imageio_ffmpeg.get_ffmpeg_exe()
        if exe and os.path.isfile(exe):
            return exe
    except Exception:
        pass
    return None


FFMPEG_PATH: Optional[str] = resolve_ffmpeg_path()


class SlidingWindowRateLimiter:
    """Thread-safe per-IP sliding-window rate limiter with stale-entry eviction."""

    def __init__(self) -> None:
        self._buckets: Dict[str, Deque[float]] = {}
        self._lock = threading.Lock()
        self._last_prune = time.monotonic()

    def check(self, key: str, limit: int, window_seconds: float) -> Tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            if len(self._buckets) > 2000 or (now - self._last_prune) > 300:
                self._prune(cutoff)
                self._last_prune = now

            bucket = self._buckets.setdefault(key, deque())
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()

            if len(bucket) >= limit:
                retry_after = max(1, int(window_seconds - (now - bucket[0])) + 1)
                return False, retry_after

            bucket.append(now)
            return True, 0

    def _prune(self, cutoff: float) -> None:
        stale_keys = [k for k, dq in self._buckets.items() if not dq or dq[-1] <= cutoff]
        for k in stale_keys:
            self._buckets.pop(k, None)


rate_limiter = SlidingWindowRateLimiter()


def get_client_ip(request: Request) -> str:
    """Resolve client IP respecting reverse-proxy X-Forwarded-For if set."""
    xff = request.headers.get("x-forwarded-for")
    if xff:
        first = xff.split(",")[0].strip()
        if first:
            return first
    return request.client.host if request.client else "unknown"


def enforce_rate_limit(request: Request, bucket_name: str, limit: int, window_seconds: float) -> None:
    ip = get_client_ip(request)
    allowed, retry_after = rate_limiter.check(f"{bucket_name}:{ip}", limit, window_seconds)
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit exceeded. Please wait {retry_after} seconds before trying again.",
            headers={"Retry-After": str(retry_after)},
        )


def _is_forbidden_ip(ip_str: str) -> bool:
    try:
        ip_obj = ipaddress.ip_address(ip_str)
    except ValueError:
        return False
    return (
        ip_obj.is_private
        or ip_obj.is_loopback
        or ip_obj.is_link_local
        or ip_obj.is_multicast
        or ip_obj.is_reserved
        or ip_obj.is_unspecified
    )


def validate_and_normalize_url(raw_url: str) -> str:
    """Validate HTTP(S) URL syntax and block localhost / private-network SSRF targets."""
    if not raw_url or not isinstance(raw_url, str):
        raise HTTPException(status_code=400, detail="Please paste a valid video URL.")

    cleaned = raw_url.strip()
    if len(cleaned) > MAX_URL_LENGTH:
        raise HTTPException(status_code=400, detail="URL is too long (maximum 2048 characters).")
    if any(ch in cleaned for ch in ("\r", "\n", "\x00")) or re.search(r"\s", cleaned):
        raise HTTPException(status_code=400, detail="URL contains invalid whitespace or control characters.")

    parsed = urllib.parse.urlparse(cleaned)
    if parsed.scheme.lower() not in ("http", "https"):
        raise HTTPException(status_code=400, detail="Only http:// and https:// URLs are supported.")

    hostname = (parsed.hostname or "").lower().strip(".")
    if not hostname or "." not in hostname:
        raise HTTPException(status_code=400, detail="Please enter a complete, valid website URL.")

    if hostname in {"localhost", "ip6-localhost"} or hostname.endswith((".local", ".internal", ".localhost")):
        raise HTTPException(status_code=400, detail="Local and private network URLs are not allowed.")

    if _is_forbidden_ip(hostname):
        raise HTTPException(status_code=400, detail="Private or loopback IP addresses are not allowed.")

    # Best-effort DNS resolution SSRF guard
    try:
        infos = socket.getaddrinfo(hostname, None)
        for info in infos:
            addr = info[4][0]
            if _is_forbidden_ip(addr):
                raise HTTPException(status_code=400, detail="Target host resolves to a restricted private IP.")
    except HTTPException:
        raise
    except OSError:
        # Let upstream extractor report DNS/connectivity error cleanly if unreachable
        pass

    return cleaned


def _host_matches(hostname: str, domain: str) -> bool:
    return hostname == domain or hostname.endswith(f".{domain}")


def detect_platform(url: str, extractor_key: Optional[str] = None) -> Dict[str, Any]:
    """Auto-detect video platform from URL hostname and/or yt-dlp extractor key."""
    hostname = (urllib.parse.urlparse(url).hostname or "").lower().lstrip("www.")
    ext_key = (extractor_key or "").lower()

    for rule in PLATFORM_RULES:
        if any(_host_matches(hostname, d) for d in rule["domains"]):
            return {
                "id": rule["id"],
                "name": rule["name"],
                "category": rule["category"],
                "icon": rule["icon"],
                "color": rule["color"],
                "note": rule.get("note", ""),
            }
        if ext_key and any(ex in ext_key for ex in rule["extractors"]):
            return {
                "id": rule["id"],
                "name": rule["name"],
                "category": rule["category"],
                "icon": rule["icon"],
                "color": rule["color"],
                "note": rule.get("note", ""),
            }

    # Handle regional country subdomains like in.pinterest.com / jp.pinterest.com
    if ".pinterest." in f".{hostname}":
        return {
            "id": "pinterest",
            "name": "Pinterest",
            "category": "Discovery & Community",
            "icon": "fa-brands fa-pinterest",
            "color": "rose",
            "note": "",
        }

    fallback_name = extractor_key or (hostname.split(".")[-2].capitalize() if "." in hostname else "Video")
    return {
        "id": ext_key or "web",
        "name": fallback_name,
        "category": "Supported Media",
        "icon": "fa-solid fa-film",
        "color": "sky",
        "note": "",
    }


def sanitize_filename(name: Optional[str], ext: str = "mp4") -> str:
    """Produce a safe cross-platform filename stripped of illegal OS/path characters."""
    raw = html_lib.unescape(name or "").strip()
    raw = re.sub(r"[\x00-\x1f\x7f-\x9f\u200b-\u200f\u202a-\u202e]+", "", raw)
    raw = re.sub(r'[<>:"/\\|?*]+', "_", raw)
    raw = re.sub(r"\s+", " ", raw).strip(" ._-")
    if not raw or raw.upper() in WINDOWS_RESERVED_NAMES:
        raw = f"CalcEquator_{raw}" if raw else "CalcEquator_Video"
    if len(raw) > 95:
        raw = raw[:95].rstrip(" ._-")
    clean_ext = re.sub(r"[^a-zA-Z0-9]", "", ext or "mp4").lower() or "mp4"
    return f"{raw}.{clean_ext}"


def build_content_disposition(filename: str) -> str:
    """Build RFC 6266 / RFC 5987 Content-Disposition header supporting Unicode & ASCII."""
    ascii_fallback = re.sub(r"[^\x20-\x7E]", "_", filename).replace('"', "'")
    if not ascii_fallback or ascii_fallback.startswith("."):
        ascii_fallback = "CalcEquator_Download" + (Path(filename).suffix or ".mp4")
    utf8_encoded = urllib.parse.quote(filename, safe="")
    return f'attachment; filename="{ascii_fallback}"; filename*=UTF-8\'\'{utf8_encoded}'


def format_duration(seconds: Any) -> str:
    if seconds is None:
        return "Live / Short"
    try:
        total = int(float(seconds))
    except (TypeError, ValueError):
        return "--:--"
    if total <= 0:
        return "--:--"
    hrs, rem = divmod(total, 3600)
    mins, secs = divmod(rem, 60)
    if hrs > 0:
        return f"{hrs}:{mins:02d}:{secs:02d}"
    return f"{mins}:{secs:02d}"


def format_bytes_label(num_bytes: Optional[float]) -> str:
    if not num_bytes or num_bytes <= 0:
        return ""
    mb = num_bytes / (1024 * 1024)
    if mb >= 1024:
        return f"~{mb / 1024:.2f} GB"
    if mb >= 1:
        return f"~{mb:.1f} MB"
    return f"~{max(1, int(num_bytes / 1024))} KB"


def classify_ytdlp_error(exc: Exception) -> HTTPException:
    """Map raw yt-dlp/network errors into clear user-facing HTTP errors."""
    msg = str(exc or "").strip()
    lower = msg.lower()

    if any(k in lower for k in ("private", "sign in", "login", "log in", "logged-in", "cookies", "subscribers-only", "follow this account", "requested content is not available, rate-limit")):
        return HTTPException(
            status_code=403,
            detail="This video is private or requires an account login/session. Only publicly accessible videos can be fetched.",
        )
    if any(k in lower for k in ("confirm your age", "age-restricted", "inappropriate for some users")):
        return HTTPException(
            status_code=403,
            detail="This video is age-restricted by the platform and requires signed-in verification.",
        )
    if any(k in lower for k in ("not available in your country", "geo-restricted", "geoblocked", "blocked it in your country")):
        return HTTPException(
            status_code=451,
            detail="This video is geo-blocked and unavailable from the server's region.",
        )
    if any(k in lower for k in ("video unavailable", "been removed", "deleted", "does not exist", "http error 404", "no longer available", "story expired")):
        return HTTPException(
            status_code=404,
            detail="Video not found. It may have been deleted, expired, or switched to private.",
        )
    if any(k in lower for k in ("is live", "live event will begin", "premieres in")):
        return HTTPException(
            status_code=422,
            detail="Active livestreams or upcoming premieres cannot be downloaded until the broadcast finishes.",
        )
    if any(k in lower for k in ("timed out", "timeout")):
        return HTTPException(
            status_code=504,
            detail="The source platform took too long to respond. Please try again in a few seconds.",
        )
    if "ffmpeg" in lower:
        return HTTPException(
            status_code=422,
            detail="FFmpeg is required to merge this video/audio stream or convert to MP3, and was not found on the server.",
        )
    if any(k in lower for k in ("unsupported url", "no video formats found", "there is no video", "unable to extract")):
        return HTTPException(
            status_code=422,
            detail="No downloadable video was found at that link. Ensure the URL points to a public video post, Reel, Short, or Clip.",
        )

    clean_tail = msg.split("ERROR:")[-1].strip() if "ERROR:" in msg else msg
    clean_tail = re.sub(r"\[[^\]]+\]\s*", "", clean_tail)[:220]
    return HTTPException(
        status_code=422,
        detail=clean_tail or "Could not extract video metadata from this URL.",
    )


class _MetaVideoHTMLParser(HTMLParser):
    """Lightweight HTML meta + JSON-LD parser for OpenGraph video fallback."""

    def __init__(self) -> None:
        super().__init__()
        self.meta: Dict[str, str] = {}
        self.video_srcs: List[str] = []
        self.json_ld_blocks: List[str] = []
        self._in_json_ld = False
        self._in_title = False
        self.page_title = ""

    def handle_starttag(self, tag: str, attrs: List[Tuple[str, Optional[str]]]) -> None:
        attr_map = {k.lower(): (v or "") for k, v in attrs}
        t = tag.lower()
        if t == "meta":
            key = (attr_map.get("property") or attr_map.get("name") or "").lower()
            content = attr_map.get("content", "").strip()
            if key and content and key not in self.meta:
                self.meta[key] = content
        elif t in ("video", "source"):
            src = attr_map.get("src", "").strip()
            if src and src.startswith(("http://", "https://")):
                self.video_srcs.append(src)
        elif t == "script" and attr_map.get("type", "").lower() == "application/ld+json":
            self._in_json_ld = True
        elif t == "title":
            self._in_title = True

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t == "script":
            self._in_json_ld = False
        elif t == "title":
            self._in_title = False

    def handle_data(self, data: str) -> None:
        if self._in_json_ld:
            self.json_ld_blocks.append(data)
        elif self._in_title:
            self.page_title += data


def _extract_jsonld_video(blocks: List[str]) -> Tuple[Optional[str], Optional[str], Optional[str]]:
    for raw in blocks:
        try:
            obj = json.loads(raw.strip())
        except Exception:
            continue
        stack = obj if isinstance(obj, list) else [obj]
        while stack:
            item = stack.pop(0)
            if not isinstance(item, dict):
                continue
            content_url = item.get("contentUrl") or item.get("embedUrl")
            if isinstance(content_url, str) and content_url.startswith(("http://", "https://")):
                thumb = item.get("thumbnailUrl")
                if isinstance(thumb, list) and thumb:
                    thumb = thumb[0]
                return content_url, item.get("name"), thumb if isinstance(thumb, str) else None
            for v in item.values():
                if isinstance(v, dict):
                    stack.append(v)
                elif isinstance(v, list):
                    stack.extend(v)
    return None, None, None


def extract_opengraph_fallback(url: str, platform: Dict[str, Any]) -> Dict[str, Any]:
    """Attempt OpenGraph / JSON-LD extraction for public Threads, ShareChat, Moj, Josh, or generic pages."""
    resp = requests.get(
        url,
        headers={
            "User-Agent": BROWSER_USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        },
        timeout=15,
    )
    if resp.status_code == 404:
        raise ValueError("Video not found (HTTP 404).")
    if resp.status_code in (401, 403):
        raise ValueError("Private or login required by platform.")
    resp.raise_for_status()

    parser = _MetaVideoHTMLParser()
    parser.feed(resp.text[:800_000])

    ld_url, ld_title, ld_thumb = _extract_jsonld_video(parser.json_ld_blocks)
    video_url = (
        parser.meta.get("og:video:secure_url")
        or parser.meta.get("og:video:url")
        or parser.meta.get("og:video")
        or parser.meta.get("twitter:player:stream")
        or ld_url
        or (parser.video_srcs[0] if parser.video_srcs else None)
    )

    # Embedded JSON fallback for Meta/Threads/regional SPA hydration payloads
    if not video_url:
        mp4_matches = re.findall(r'"(?:video_url|contentUrl|playUrl|playback_url|src)"\s*:\s*"(https?:\\?/\\?/[^"]+?\.(?:mp4|m3u8)[^"]*)"', resp.text)
        if mp4_matches:
            video_url = mp4_matches[0].replace("\\/", "/").replace("\\u0026", "&")

    if not video_url:
        raise ValueError(f"Unsupported URL or no public video found on {platform['name']}.")

    video_url = html_lib.unescape(video_url)
    validate_and_normalize_url(video_url)

    title = html_lib.unescape(
        parser.meta.get("og:title")
        or ld_title
        or parser.page_title.strip()
        or f"{platform['name']} Video"
    )
    thumbnail = (
        parser.meta.get("og:image:secure_url")
        or parser.meta.get("og:image")
        or ld_thumb
    )

    return {
        "title": title,
        "thumbnail": thumbnail,
        "duration": None,
        "uploader": platform["name"],
        "webpage_url": url,
        "direct_media_url": video_url,
        "is_fallback": True,
        "formats": [
            {
                "format_id": "fallback_best",
                "ext": "mp4",
                "height": 720,
                "width": 720,
                "vcodec": "h264",
                "acodec": "aac",
                "url": video_url,
            }
        ],
    }


def _primary_info_dict(info: Dict[str, Any]) -> Dict[str, Any]:
    if "entries" in info and info["entries"]:
        for entry in info["entries"]:
            if isinstance(entry, dict):
                return entry
    return info


def _is_tiktok_watermarked(fmt: Dict[str, Any], platform_id: str) -> bool:
    if platform_id != "tiktok":
        return False
    note = f"{fmt.get('format_id', '')} {fmt.get('format_note', '')}".lower()
    if "watermark" in note and "no" not in note and "without" not in note:
        return True
    if "download" in (fmt.get("format_id") or "").lower() and "play" not in note and "nowm" not in note:
        # yt-dlp marks no-watermark TikTok playback formats without 'watermark'
        return "watermark" in note
    return False


def _effective_resolution(fmt: Dict[str, Any]) -> int:
    w = fmt.get("width") or 0
    h = fmt.get("height") or 0
    if w and h:
        # Use shorter edge for vertical Reels/Shorts/TikToks so 1080x1920 -> 1080p
        return min(w, h) if h > w else h
    return h or 0


def _pick_best_audio_size(formats: List[Dict[str, Any]]) -> float:
    audio_sizes = [
        float(f.get("filesize") or f.get("filesize_approx") or 0)
        for f in formats
        if f.get("vcodec") == "none" and f.get("acodec") not in (None, "none")
    ]
    return max(audio_sizes) if audio_sizes else 0.0


def build_quality_options(info: Dict[str, Any], platform: Dict[str, Any], ffmpeg_available: bool) -> List[Dict[str, Any]]:
    """Normalize yt-dlp formats into clean UI quality presets (MP4 + MP3)."""
    formats: List[Dict[str, Any]] = list(info.get("formats") or [])
    platform_id = platform["id"]
    best_audio_bytes = _pick_best_audio_size(formats)

    # Filter out storyboard/image-only and broken formats
    video_formats: List[Dict[str, Any]] = []
    for f in formats:
        vcodec = f.get("vcodec")
        if vcodec == "none" or f.get("ext") in ("mhtml", "jpg", "png", "webp"):
            continue
        has_audio = f.get("acodec") not in (None, "none")
        if not has_audio and not ffmpeg_available:
            # Skip video-only DASH formats when ffmpeg cannot merge them
            continue
        video_formats.append(f)

    # Prefer clean TikTok streams without watermark when non-watermarked candidates exist
    clean_tiktok = [f for f in video_formats if not _is_tiktok_watermarked(f, platform_id)]
    if clean_tiktok:
        video_formats = clean_tiktok

    res_buckets: Dict[int, Dict[str, Any]] = {}
    for f in video_formats:
        res = _effective_resolution(f)
        if res <= 0:
            res = 720
        has_audio = f.get("acodec") not in (None, "none")
        is_mp4 = f.get("ext") == "mp4"
        is_h264 = "avc" in (f.get("vcodec") or "").lower() or "h264" in (f.get("vcodec") or "").lower()
        tbr = float(f.get("tbr") or f.get("vbr") or 0)
        score = (
            (10_000 if has_audio else 0)
            + (2_000 if is_mp4 else 0)
            + (500 if is_h264 else 0)
            + tbr
        )
        existing = res_buckets.get(res)
        if not existing or score > existing["_score"]:
            raw_size = float(f.get("filesize") or f.get("filesize_approx") or 0)
            est_size = raw_size + (best_audio_bytes if (raw_size and not has_audio) else 0)
            res_buckets[res] = {
                "_score": score,
                "res": res,
                "format_id": str(f.get("format_id") or "best"),
                "needs_audio": not has_audio,
                "ext": "mp4",
                "size_bytes": est_size,
            }

    options: List[Dict[str, Any]] = []
    # 1. Best Available option always first
    best_bucket = res_buckets[max(res_buckets.keys())] if res_buckets else None
    best_badge = f"{best_bucket['res']}p" if best_bucket else "Auto HD"
    options.append({
        "quality": "best",
        "format_id": best_bucket["format_id"] if best_bucket else "",
        "needs_audio": best_bucket["needs_audio"] if best_bucket else False,
        "label": f"Best Quality ({best_badge} MP4)",
        "badge": "AUTO BEST",
        "ext": "mp4",
        "size_label": format_bytes_label(best_bucket["size_bytes"]) if best_bucket else "",
        "requires_ffmpeg": bool(best_bucket and best_bucket["needs_audio"]),
        "available": True,
    })

    # 2. Distinct resolution options (high to low, up to 6)
    standard_names = {
        2160: "4K Ultra HD (2160p)",
        1440: "2K QHD (1440p)",
        1080: "Full HD (1080p)",
        720: "HD (720p)",
        540: "SD+ (540p)",
        480: "SD (480p)",
        360: "Compact (360p)",
        240: "Low Data (240p)",
    }
    seen_labels = set()
    for res in sorted(res_buckets.keys(), reverse=True):
        if len(seen_labels) >= 6:
            break
        b = res_buckets[res]
        label_name = standard_names.get(res, f"{res}p MP4")
        if label_name in seen_labels:
            continue
        seen_labels.add(label_name)
        options.append({
            "quality": str(res),
            "format_id": b["format_id"],
            "needs_audio": b["needs_audio"],
            "label": label_name,
            "badge": f"{res}p MP4",
            "ext": "mp4",
            "size_label": format_bytes_label(b["size_bytes"]),
            "requires_ffmpeg": b["needs_audio"],
            "available": True,
        })

    # 3. MP3 Audio conversion option (powered by FFmpeg)
    audio_formats = [f for f in formats if f.get("acodec") not in (None, "none")]
    audio_size = _pick_best_audio_size(formats)
    if audio_formats or video_formats:
        options.append({
            "quality": "mp3",
            "format_id": "mp3",
            "needs_audio": False,
            "label": "MP3 Audio (192 kbps)",
            "badge": "MP3 AUDIO",
            "ext": "mp3",
            "size_label": format_bytes_label(audio_size) if audio_size else "",
            "requires_ffmpeg": True,
            "available": ffmpeg_available,
        })

    return options


def _extract_info_sync(url: str) -> Dict[str, Any]:
    platform = detect_platform(url)
    ydl_opts: Dict[str, Any] = {
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
        "noplaylist": True,
        "socket_timeout": 20,
        "retries": 2,
        "http_headers": {"User-Agent": BROWSER_USER_AGENT},
    }
    if FFMPEG_PATH:
        ydl_opts["ffmpeg_location"] = FFMPEG_PATH

    info: Optional[Dict[str, Any]] = None
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            extracted = ydl.extract_info(url, download=False)
            if isinstance(extracted, dict):
                info = _primary_info_dict(extracted)
    except Exception as exc:
        if platform["id"] in FALLBACK_HTML_PLATFORMS or "unsupported url" in str(exc).lower():
            try:
                info = extract_opengraph_fallback(url, platform)
            except Exception as fb_exc:
                raise classify_ytdlp_error(fb_exc) from fb_exc
        else:
            raise classify_ytdlp_error(exc) from exc

    if not info:
        raise HTTPException(status_code=422, detail="Could not retrieve video metadata.")

    detected_platform = detect_platform(
        info.get("webpage_url") or url,
        extractor_key=info.get("extractor_key") or info.get("extractor"),
    )
    qualities = build_quality_options(info, detected_platform, bool(FFMPEG_PATH))

    return {
        "ok": True,
        "url": url,
        "title": info.get("title") or f"{detected_platform['name']} Video",
        "thumbnail": info.get("thumbnail") or "",
        "duration": info.get("duration"),
        "duration_label": format_duration(info.get("duration")),
        "uploader": info.get("uploader") or info.get("channel") or "",
        "platform": detected_platform,
        "ffmpeg_available": bool(FFMPEG_PATH),
        "formats": qualities,
    }


def _make_format_selector(
    ydl_ref: Dict[str, yt_dlp.YoutubeDL],
    quality: str,
    requested_format_id: Optional[str],
    platform_id: str,
    ffmpeg_available: bool,
) -> Callable[[Dict[str, Any]], List[Dict[str, Any]]]:
    """Custom yt-dlp format selector supporting vertical reels, TikTok no-WM, and DASH merging."""
    def selector(ctx: Dict[str, Any]) -> List[Dict[str, Any]]:
        formats = list(ctx.get("formats") or [])
        if not formats:
            return []

        ydl = ydl_ref["ydl"]
        clean_formats = [f for f in formats if not _is_tiktok_watermarked(f, platform_id)]
        pool = clean_formats if clean_formats else formats

        def _merge_or_single(vid: Dict[str, Any]) -> List[Dict[str, Any]]:
            vid_id = str(vid.get("format_id") or "")
            has_audio = vid.get("acodec") not in (None, "none")
            has_video = vid.get("vcodec") not in (None, "none")
            if has_video and not has_audio and ffmpeg_available:
                audio_only = [
                    f for f in pool
                    if f.get("vcodec") == "none" and f.get("acodec") not in (None, "none")
                ]
                if audio_only:
                    audio_only.sort(
                        key=lambda a: (1 if a.get("ext") == "m4a" else 0, float(a.get("abr") or a.get("tbr") or 0)),
                        reverse=True,
                    )
                    aud_id = str(audio_only[0].get("format_id") or "")
                    if vid_id and aud_id:
                        try:
                            return list(ydl.build_format_selector(f"{vid_id}+{aud_id}")(ctx))
                        except Exception:
                            pass
            if vid_id:
                try:
                    return list(ydl.build_format_selector(vid_id)(ctx))
                except Exception:
                    pass
            return [vid]

        # Specific format_id requested from /api/fetch-info
        if requested_format_id and requested_format_id not in ("best", "mp3", "fallback_best"):
            match = next((f for f in pool if str(f.get("format_id")) == requested_format_id), None)
            if match:
                return _merge_or_single(match)

        # Numeric quality limit (e.g., "1080", "720") or "best"
        target_res: Optional[int] = int(quality) if quality.isdigit() else None
        videos = [
            f for f in pool
            if f.get("vcodec") not in (None, "none") and f.get("ext") not in ("mhtml", "jpg", "png", "webp")
        ]
        if not ffmpeg_available:
            muxed = [f for f in videos if f.get("acodec") not in (None, "none")]
            if muxed:
                videos = muxed

        if target_res and videos:
            within = [f for f in videos if _effective_resolution(f) <= target_res]
            if within:
                videos = within

        if not videos:
            return [pool[-1]]

        def vid_rank(f: Dict[str, Any]) -> Tuple[int, int, int, int, float]:
            has_audio = 1 if f.get("acodec") not in (None, "none") else 0
            is_mp4 = 1 if f.get("ext") == "mp4" else 0
            is_h264 = 1 if ("avc" in (f.get("vcodec") or "").lower() or "h264" in (f.get("vcodec") or "").lower()) else 0
            return (
                _effective_resolution(f),
                is_mp4,
                is_h264,
                has_audio if not ffmpeg_available else 0,
                float(f.get("tbr") or f.get("vbr") or 0),
            )

        best_vid = max(videos, key=vid_rank)
        return _merge_or_single(best_vid)

    return selector


def _find_downloaded_file(temp_dir: str) -> Path:
    candidates = [
        p for p in Path(temp_dir).iterdir()
        if p.is_file() and p.suffix not in (".part", ".ytdl", ".tmp") and p.stat().st_size > 0
    ]
    if not candidates:
        raise RuntimeError("Download finished but no output media file was produced.")
    # Return the newest / largest final output file
    return max(candidates, key=lambda p: p.stat().st_size)


def _download_sync(url: str, quality: str, format_id: Optional[str], custom_title: Optional[str]) -> Tuple[Path, Path, str]:
    temp_dir = Path(tempfile.mkdtemp(prefix=TEMP_DIR_PREFIX))
    try:
        platform = detect_platform(url)
        is_mp3 = quality == "mp3"
        if is_mp3 and not FFMPEG_PATH:
            raise HTTPException(
                status_code=422,
                detail="FFmpeg is missing on the server and is required for MP3 conversion.",
            )

        target_url = url
        fallback_title: Optional[str] = None

        # Pre-check fallback platforms if native extractor is unavailable
        if platform["id"] in FALLBACK_HTML_PLATFORMS and (format_id == "fallback_best" or format_id is None):
            try:
                fb = extract_opengraph_fallback(url, platform)
                target_url = fb["direct_media_url"]
                fallback_title = fb["title"]
            except Exception:
                target_url = url

        out_template = str(temp_dir / "media.%(ext)s")
        ydl_opts: Dict[str, Any] = {
            "quiet": True,
            "no_warnings": True,
            "noplaylist": True,
            "outtmpl": out_template,
            "socket_timeout": 25,
            "retries": 3,
            "fragment_retries": 3,
            "http_headers": {"User-Agent": BROWSER_USER_AGENT},
        }
        if FFMPEG_PATH:
            ydl_opts["ffmpeg_location"] = FFMPEG_PATH

        ydl_ref: Dict[str, yt_dlp.YoutubeDL] = {}
        if is_mp3:
            ydl_opts["format"] = "bestaudio/best"
            ydl_opts["postprocessors"] = [{
                "key": "FFmpegExtractAudio",
                "preferredcodec": "mp3",
                "preferredquality": "192",
            }]
        else:
            ydl_opts["format"] = _make_format_selector(ydl_ref, quality, format_id, platform["id"], bool(FFMPEG_PATH))
            if FFMPEG_PATH:
                ydl_opts["merge_output_format"] = "mp4"

        title_hint = custom_title or fallback_title or ""
        try:
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                ydl_ref["ydl"] = ydl
                extracted = ydl.extract_info(target_url, download=True)
                if isinstance(extracted, dict):
                    primary = _primary_info_dict(extracted)
                    title_hint = custom_title or primary.get("title") or fallback_title or ""
        except Exception as exc:
            # If user pasted a fallback platform URL directly to /api/download and yt-dlp raised Unsupported URL
            if "unsupported url" in str(exc).lower() and target_url == url:
                try:
                    fb = extract_opengraph_fallback(url, platform)
                    fallback_title = fb["title"]
                    ydl_opts["format"] = "bestaudio/best" if is_mp3 else "best"
                    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                        ydl.extract_info(fb["direct_media_url"], download=True)
                    title_hint = custom_title or fallback_title
                except Exception as fb_exc:
                    raise classify_ytdlp_error(fb_exc) from fb_exc
            else:
                raise classify_ytdlp_error(exc) from exc

        media_file = _find_downloaded_file(str(temp_dir))
        ext = "mp3" if is_mp3 else (media_file.suffix.lstrip(".") or "mp4")
        safe_name = sanitize_filename(title_hint or f"{platform['name']}_Video", ext=ext)
        return temp_dir, media_file, safe_name

    except Exception:
        shutil.rmtree(temp_dir, ignore_errors=True)
        raise


def cleanup_stale_temp_dirs(max_age_seconds: int = 3600) -> None:
    """Sweep any orphaned downloader temp directories older than max_age_seconds."""
    tmp_root = Path(tempfile.gettempdir())
    now = time.time()
    try:
        for entry in tmp_root.iterdir():
            if entry.is_dir() and entry.name.startswith(TEMP_DIR_PREFIX):
                try:
                    if (now - entry.stat().st_mtime) > max_age_seconds:
                        shutil.rmtree(entry, ignore_errors=True)
                except Exception:
                    pass
    except Exception:
        pass


class FetchInfoRequest(BaseModel):
    url: str = Field(..., min_length=4, max_length=MAX_URL_LENGTH, description="Public video URL")


@asynccontextmanager
async def lifespan(_: FastAPI):
    cleanup_stale_temp_dirs()
    yield


app = FastAPI(
    title="CalcEquator Universal Video Downloader API",
    version="1.0.0",
    description="yt-dlp + FFmpeg powered metadata & streaming downloader supporting 20+ platforms.",
    lifespan=lifespan,
)

raw_origins = os.environ.get("CALCEQUATOR_CORS_ORIGINS", "*").strip()
cors_origins = [o.strip() for o in raw_origins.split(",") if o.strip()] if raw_origins != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition", "Content-Length", "X-Platform-Name"],
)


@app.middleware("http")
async def add_private_network_access_header(request: Request, call_next):
    """Allow HTTPS frontends (e.g. GitHub Pages / Cloudflare) to talk to local 127.0.0.1:8000 in Chrome."""
    response = await call_next(request)
    if request.headers.get("access-control-request-private-network") == "true" or request.url.path.startswith("/api/"):
        response.headers["Access-Control-Allow-Private-Network"] = "true"
    return response


@app.exception_handler(HTTPException)
async def http_exception_handler(_: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={"ok": False, "error": exc.detail},
        headers=exc.headers or {},
    )


@app.get("/api/health")
async def api_health() -> Dict[str, Any]:
    """Return service status, yt-dlp version, and FFmpeg binary availability."""
    return {
        "ok": True,
        "service": "CalcEquator Video Downloader API",
        "yt_dlp_version": yt_dlp.version.__version__,
        "ffmpeg_available": bool(FFMPEG_PATH),
    }


@app.post("/api/fetch-info")
async def api_fetch_info(payload: FetchInfoRequest, request: Request) -> Dict[str, Any]:
    """Validate URL, auto-detect platform, and return video metadata & downloadable qualities."""
    enforce_rate_limit(request, "fetch-info", limit=25, window_seconds=60.0)
    clean_url = validate_and_normalize_url(payload.url)

    try:
        return await asyncio.wait_for(asyncio.to_thread(_extract_info_sync, clean_url), timeout=FETCH_TIMEOUT_SEC)
    except asyncio.TimeoutError:
        raise HTTPException(
            status_code=504,
            detail="Fetching video info timed out. The platform may be slow or blocking requests.",
        )


@app.get("/api/download")
async def api_download(
    request: Request,
    url: str = Query(..., min_length=4, max_length=MAX_URL_LENGTH),
    quality: str = Query("best", pattern=r"^(best|mp3|[0-9]{2,4})$"),
    format_id: Optional[str] = Query(None, pattern=r"^[A-Za-z0-9_+.-]{1,64}$"),
    title: Optional[str] = Query(None, max_length=180),
) -> StreamingResponse:
    """Download/merge selected quality via yt-dlp + FFmpeg and stream immediately with temp cleanup."""
    enforce_rate_limit(request, "download", limit=12, window_seconds=60.0)
    clean_url = validate_and_normalize_url(url)

    try:
        temp_dir, media_file, safe_filename = await asyncio.wait_for(
            asyncio.to_thread(_download_sync, clean_url, quality, format_id, title),
            timeout=DOWNLOAD_PREP_TIMEOUT_SEC,
        )
    except asyncio.TimeoutError:
        raise HTTPException(
            status_code=504,
            detail="Video preparation timed out. Try a smaller resolution or shorter clip.",
        )

    file_size = media_file.stat().st_size
    mime_type = "audio/mpeg" if safe_filename.endswith(".mp3") else (mimetypes.guess_type(safe_filename)[0] or "video/mp4")

    def cleanup_dir() -> None:
        shutil.rmtree(temp_dir, ignore_errors=True)

    def file_iterator():
        try:
            with open(media_file, "rb") as fh:
                while True:
                    chunk = fh.read(STREAM_CHUNK_SIZE)
                    if not chunk:
                        break
                    yield chunk
        finally:
            cleanup_dir()

    headers = {
        "Content-Disposition": build_content_disposition(safe_filename),
        "Content-Length": str(file_size),
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Content-Type-Options": "nosniff",
    }

    return StreamingResponse(
        file_iterator(),
        media_type=mime_type,
        headers=headers,
        background=BackgroundTask(cleanup_dir),
    )


def _fetch_thumbnail_sync(clean_url: str) -> Tuple[bytes, str]:
    resp = requests.get(
        clean_url,
        headers={"User-Agent": BROWSER_USER_AGENT},
        timeout=10,
        stream=True,
    )
    resp.raise_for_status()
    ctype = (resp.headers.get("Content-Type") or "image/jpeg").split(";")[0].strip().lower()
    if not ctype.startswith("image/"):
        raise ValueError("URL did not return an image.")
    buf = bytearray()
    for chunk in resp.iter_content(chunk_size=65536):
        buf.extend(chunk)
        if len(buf) > 5 * 1024 * 1024:
            raise ValueError("Thumbnail exceeds 5MB limit.")
    return bytes(buf), ctype


@app.get("/api/thumbnail")
async def api_thumbnail(url: str = Query(..., min_length=4, max_length=MAX_URL_LENGTH)) -> Response:
    """Safely proxy CORS/hotlink-protected video thumbnails for preview rendering."""
    clean_url = validate_and_normalize_url(url)
    try:
        data, ctype = await asyncio.wait_for(asyncio.to_thread(_fetch_thumbnail_sync, clean_url), timeout=12.0)
        return Response(
            content=data,
            media_type=ctype,
            headers={"Cache-Control": "public, max-age=1800"},
        )
    except Exception:
        raise HTTPException(status_code=404, detail="Thumbnail unavailable.")


# Mount static CalcEquator frontend after /api routes so /api/* takes precedence
app.mount("/", StaticFiles(directory=str(BASE_DIR), html=True), name="static")


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", "8000"))
    uvicorn.run("server:app", host="127.0.0.1", port=port, reload=False)
