# MEDHA-ONE Custom Domain Architecture & DNS Configuration

Canonical Production Domain: **`https://medha-one.com`**  
Authenticated Application Workspace: **`https://app.medha-one.com`**  
Centralized API Gateway: **`https://api.medha-one.com`**  

---

## 1. Production DNS Record Specifications

Configure the following records in your DNS management provider (Cloudflare, AWS Route 53, Namecheap, GoDaddy):

| Type | Host / Name | Target / Value | TTL | Proxy / SSL |
| :--- | :--- | :--- | :--- | :--- |
| **A** | `@` (`medha-one.com`) | `76.76.21.21` (or your static host IP) | Auto | Proxied (Full Strict SSL) |
| **CNAME** | `www` | `cname.medha-one.com` | Auto | Proxied |
| **CNAME** | `app` | `medha-one.com` | Auto | Proxied |
| **A / CNAME** | `api` | Points to backend server IP / domain | Auto | Proxied |
| **TXT** | `@` | `v=spf1 include:_spf.google.com ~all` | 3600 | Verification |

---

## 2. Next.js Domain Integration

1. **`metadataBase`:** Defined in `apps/web/app/layout.tsx` as `https://medha-one.com`.
2. **`robots.ts` & `sitemap.ts`:** Automatically deployed to `https://medha-one.com/robots.txt` and `https://medha-one.com/sitemap.xml`.
3. **Favicon & Brand Icon:** Rendered at `https://medha-one.com/icon.svg` and `https://medha-one.com/favicon.svg`.
4. **Zero AI slog tags:** Completely purged of any "Made with AI" badges or third-party template trackers.
