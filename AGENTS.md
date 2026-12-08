# YU HOME for agents

Remote MCP server: `https://yuhome-mcp.vercel.app/api/mcp` (Streamable HTTP, JSON replies, no sign-in, no session).

| Tool | Writes | What it does |
| --- | --- | --- |
| `get_company_info` | no | What YU HOME is, what it sells, its stated values and standard warranty |
| `list_products` | no | Products with the price shown on the site on the snapshot date. Takes an optional search word |
| `get_product` | no | One product in full, by handle |
| `list_showrooms` | no | The showroom and authorised retailers with address and opening hours |
| `search_faqs` | no | Search the questions and answers on the FAQ page |
| `get_warranty_insurance_policies` | no | YUcare warranty, Safe Nest home insurance, installation, delivery and refund rules in summary |
| `get_contact_details` | no | Phone, opening hours, showroom address and the contact page |
| `how_to_enquire` | no | The public contact and showroom pages for a site survey, showroom visit or support. Sends nothing |

## Rules

- Quote prices only as 'shown on the site on the snapshot date' and send the person to the product page to confirm.
- Never take a name, phone number or address. For a survey or visit, call `how_to_enquire` and give the person YU HOME's contact link and phone number.
- Answer from the tools. If something is not there, give the contact details.

## Check the live server

`node scripts/check-hosted.mjs` calls initialize, tools/list and one read tool. It changes nothing.

## This repo

It holds client configuration, skills, plugin manifests and the read-only server. The hosted server is a small standalone read-only service on Vercel that answers from `data/snapshot.json`, a copy of what the public yuhome.com.sg pages say. It is not part of the YU HOME website and has no access to any YU HOME system. Snapshot date: 8 December 2026.
