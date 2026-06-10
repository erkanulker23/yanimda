# Data Safety Inventory Draft

Use this draft to fill Google Play Data Safety and Apple privacy nutrition labels. Final answers must match the production backend.

## Data Types

| Data type | Collected | Purpose | Shared |
| --- | --- | --- | --- |
| Name / profile | Yes | Account, profile, social discovery | Service providers only |
| Approximate location | Yes, manual city/district/neighborhood | Event relevance | Service providers only |
| Photos / media | Planned if profile or story uploads are enabled | Profile and stories | Service providers only |
| Messages | Yes if chat backend is enabled | User communication, safety | Service providers only |
| User-generated events/stories/rooms | Yes | Core app functionality | Other users and service providers |
| Reports / blocks | Yes | Safety, moderation, abuse prevention | Service providers only |
| Diagnostics | Recommended | Crash and reliability monitoring | Service providers only |
| Device GPS | No in current app | Not requested | No |
| Contacts | No | Not requested | No |
| Advertising ID | No in current app | Not used | No |

## Required Production Capabilities

- Account deletion request flow.
- Content/report moderation queue.
- Blocked user enforcement.
- HTTPS-only API.
- Privacy policy URL.
- Terms of use URL.
- Community guidelines URL.
- Support URL or support email.

## Current App Notes

- The current app selects location manually and does not request native location permission.
- Android permissions are explicitly set to an empty array in `app.json`.
- If media upload, push notifications, GPS or analytics are added later, this document and store forms must be updated.
