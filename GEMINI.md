# YU HOME

YU HOME, automated laundry systems and home appliances in Singapore. The MCP server `yuhome` is `https://yuhome-mcp.vercel.app/api/mcp` and needs no sign-in.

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

Rules:

- Quote prices only as 'shown on the site on the snapshot date' and send the person to the product page to confirm.
- Never take a name, phone number or address. For a survey or visit, call `how_to_enquire` and give the person YU HOME's contact link and phone number.
- Answer from the tools. If something is not there, give the contact details.
