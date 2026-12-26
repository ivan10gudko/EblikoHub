# Media Service frontend integration

## Service

- Development base URL: `http://localhost:5016`
- Frontend environment variable: `VITE_MEDIA_API_URL`
- Production deployments must set this to the public Media Service origin.
- The service exposes controllers at `/voices`, `/stream`, and `/proxy/hls`.

## Voice discovery

`GET /voices`

Query parameters:

| Name | ASP.NET type | Required |
|---|---|---|
| `MalId` | `int` | yes, greater than zero |
| `Language` | enum | yes; enum values are `ENG`, `UKR`, `RU` |
| `Title` | string | optional |
| `TitleEnglish` | string | optional |
| `Year` | int | optional |
| `EpisodesCount` | int | optional |
| `ShikimoriId` | string | optional |
| `provider` | string | optional preferred provider |

Response: JSON array of `VoiceOptionDto`:

```json
[
  {
    "id": "123",
    "authorName": "Author or translation name",
    "language": "RU",
    "type": "Dub",
    "providerName": "kodik",
    "sourceAnimeId": "shikimori:12345"
  }
]
```

Actual provider selection by language:

- `ENG`: `aniwatch`, `9anime` (Aniwaves is registered but is not in the default ENG configuration).
- `RU`: `anitokyo`, `kodik`.
- `UKR`: no default provider configuration. It should not be shown until a provider is configured.

The fallback service does not aggregate providers. It returns the first provider that has at least one voice. A provider and a voice author are separate concepts.

## Stream resolution

`GET /stream`

Query parameters:

| Name | Type | Notes |
|---|---|---|
| `sourceAnimeId` | string | required top-level route parameter |
| `episodeNumber` | int | required and greater than zero |
| `Language` | enum | `ENG`, `UKR`, or `RU` |
| `Type` | enum | `Sub`, `Dub`, or `Voiceover` |
| `Provider` | string | required by the validator |
| `VoiceId` | string | optional voice/translation identifier |
| `SourceAnimeId` | string | optional DTO source ID; used by Kodik/Anitokyo |
| `Quality` | int | optional provider-supported quality |

Example:

```text
GET /stream?sourceAnimeId=123&episodeNumber=1&Language=RU&Type=Dub&Provider=kodik&VoiceId=456&SourceAnimeId=shikimori%3A12345&Quality=720
```

The response is the serialized playable URL string. Provider behavior differs:

- NineAnime: resolves MegaPlay and accepts `Type`; `Quality` is currently not parsed.
- Aniwaves: resolves VHS CDN and accepts `Type`; only VHS CDN embeds are supported.
- Aniwatch: resolves episode/server data and accepts `Type`.
- Anitokyo: requires `VoiceId` for a precise voice and supports `Quality` in its browser stream resolver.
- Kodik: uses `VoiceId`, source ID, and optionally `Quality`.

No public episode-list endpoint exists. Episodes are therefore listed from MAL/Jikan episode metadata and verified only by `/stream`. MAL counts must not be presented as guaranteed provider availability. Provider failures are reported as stream resolution errors rather than invented episodes.

## HLS proxy

`GET /proxy/hls?url={encodedUrl}&referer={encodedReferer}`

The proxy:

- rewrites nested and absolute HLS URLs;
- forwards Range requests;
- streams binary segments;
- adds CORS headers;
- applies provider-specific Referer defaults;
- blocks loopback and private IPv4 targets.

The frontend sends HLS URLs through this proxy. MP4/direct streams remain direct. DNS rebinding and IPv6 private-address coverage should be considered additional SSRF hardening if the proxy is exposed publicly.

## Playback flow

1. Select `ENG` or `RU`; unsupported `UKR` is hidden until provider configuration exists.
2. Query `/voices` with MAL and title metadata.
3. Select a returned voice. Preserve `Id`, `ProviderName`, `Language`, `Type`, and `SourceAnimeId`.
4. Select an episode. The stream API is queried only after a voice is selected.
5. Request `/stream` with the selected episode, voice, provider, source ID, and optional quality.
6. Initialize HLS.js for HLS URLs or native HTML5 video for direct media.

There is no autoplay on voice or episode changes.

## Missing backend functionality

- No episode discovery endpoint; `EpisodeDetailDto` exists but is not exposed by `AnimeController`.
- No quality discovery endpoint. Only HLS master playlist variants discovered by HLS.js and provider-specific `Quality` parameters are usable.
- No aggregate provider voice endpoint. The fallback behavior remains first-successful-provider only.

The backend extension to add these capabilities should be in the existing fallback/parser interfaces, not a frontend mock or aggregation layer.
