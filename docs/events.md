# Journey events

Reference for analytics: every event the site sends, and the metadata keys it carries.
Source of truth: `src/services/journeyTrack.ts`. Update this file whenever an event changes.

## Delivery

Each event goes to two places:

1. **GA4** via `ReactGA.event(event_name, { partner_name, device_type, ...metadata })`.
2. **Journey-tracking backend** via `POST /api/journey-track`. It is sent with `keepalive: true` and the `partner-token` header. The server forwards it to `${JT_API_URL}/push?type=PARTNER_JOURNEY_TRACK`.

Journey-tracking payload:

```json
{
  "event_name": "string",
  "session_id": "string (per browser tab, sessionStorage bk_session_id)",
  "device_type": "mobile | tablet | desktop",
  "metadata": { "...": "event-specific keys below" }
}
```

**`click_id`:** when the landing URL has `?click_id=`, `?clickId=` or `?cid=`, the value is stored for the session and added to the metadata of **every** event as `click_id`. It is not repeated in the tables below.

**`mobile_number`:** when the landing URL has `?mobile_number=`, `?mobileNumber=`, `?mobile=` or `?p3=` (Moneycontrol links), the value (already hashed by the partner) is stored for the session (sessionStorage `bk_mobile_number`). It is added unchanged to the metadata of **every** journey-tracking event as `mobile_number`. Embedding partners can also call `setMobileNumber()` / `clearMobileNumber()` from `journeyTrack.ts`. If no value is available it is sent as an empty string (`"mobile_number": ""`). It is **never** sent to GA4. It is not repeated in the tables below.

## Apply `source` values

`source` on `redirect_to_url`, and on the `/redirect` URL, is one of:

| source | Triggered from |
|---|---|
| `listing` | Card listing page (`/`, `/cards`) |
| `detail` | Card detail page (`/cards/{alias}`) |
| `scg_results` | Super Card Genius results list |
| `scg_detail` | Super Card Genius selected-card view |
| `ccg_results` | Category Card Genius results |
| `bmc_results` | Beat My Card results |
| `compare_panel` | Card comparison panel |
| `popular_cards` | Popular credit cards section |
| `eligibility_modal` | Auto-redirect after passing the eligibility check |

## Events currently emitted

### Homepage Events

| event_name | metadata keys |
|---|---|
| `home_page_view` | — |

### Navigation Events

| event_name | metadata keys |
|---|---|
| `nav_home_clicked` | `menu_item` |
| `nav_discover_clicked` | `menu_item` |
| `nav_about_clicked` | `menu_item` |
| `nav_tools_dropdown_opened` | — |
| `nav_tool_selected` | `tool_name` |
| `nav_blogs_clicked` | `menu_item` |
| `nav_socials_dropdown_opened` | — |
| `nav_social_selected` | `social_platform` |
| `nav_logo_clicked` | — |

### Hero Section Events

| event_name | metadata keys |
|---|---|
| `hero_explore_picks_anchor_clicked` | `button_position` |
| `hero_search_bar_focused` | — |
| `search_submitted` | `search_query` |
| `search_query_typed` | `search_query` |
| `hero_explore_all_cards_clicked` | `button_position` |

### Picks Section Events

| event_name | metadata keys |
|---|---|
| `picks_section_viewed` | — |
| `picks_tab_selected` | `tab_name` |
| `picks_card_clicked` | `card_alias`, `card_name`, `bank`, `tab_name` |
| `picks_card_details_clicked` | `card_alias`, `card_name`, `tab_name` |

### Tools Section Events

| event_name | metadata keys |
|---|---|
| `tools_section_viewed` | — |
| `homepage_super_card_genius_clicked` | `tool_name`, `button_position` |
| `homepage_beat_my_card_clicked` | `tool_name`, `button_position` |
| `homepage_category_card_genius_clicked` | `tool_name`, `button_position` |

### Footer Section Events

| event_name | metadata keys |
|---|---|
| `footer_section_viewed` | — |
| `footer_quick_link_clicked` | `link_name` |
| `footer_email_clicked` | `email` |
| `footer_bankkaro_logo_clicked` | — |
| `footer_privacy_policy_clicked` | — |
| `footer_terms_clicked` | — |

### Discover Page Events

| event_name | metadata keys |
|---|---|
| `discover_page_view` | — |
| `discover_search_bar_focused` | — |
| `discover_search_query_typed` | `search_query` |
| `discover_search_submitted` | `search_query` |

### Eligibility Section Events (DISCOVER)

| event_name | metadata keys |
|---|---|
| `eligibility_section_viewed` | — |
| `eligibility_pincode_filled` | `pincode` |
| `eligibility_income_filled` | `monthly_income` |
| `eligibility_employment_selected` | `employment_status` |
| `eligibility_details_filled` | `pincode`, `monthly_income`, `employment_status` |
| `eligibility_check_clicked` | — |
| `eligibility_checked` | `pincode`, `monthly_income`, `employment_status`, `eligible_cards_count` |

### Filter Events

| event_name | metadata keys |
|---|---|
| `filter_panel_viewed` | — |
| `filter_category_selected` | `category` |
| `filter_fee_range_opened` | — |
| `filter_fee_range_selected` | `fee_range` |
| `filter_network_opened` | — |
| `filter_network_selected` | `network` |
| `listing_filters_selected` | `filter_type`, `filter_value` |
| `filters_cleared` | — |
| `listing_clear_all_filters` | — |

### Listing Page Events

| event_name | metadata keys |
|---|---|
| `listing_page_view` | `total_cards`, `displayed_count` |
| `card_clicked` | `card_alias`, `card_name`, `bank`, `position` |
| `card_details_clicked` | `card_alias`, `card_name`, `position` |
| `listing_apply_now_clicked` | `card_alias`, `source` |
| `listing_load_more_clicked` | — |

### Comparison Events

| event_name | metadata keys |
|---|---|
| `compare_card_added` | `card_id`, `card_name`, `source` |
| `compare_card_removed` | `card_id`, `card_name` |
| `compare_panel_viewed` | `cards_count` |
| `compare_now_clicked` | `card_ids` |

### Card Details Page Events

| event_name | metadata keys |
|---|---|
| `card_details_page_view` | `card_alias`, `card_name`, `bank`, `source` |
| `card_details_back_clicked` | `card_alias` |
| `card_details_breadcrumb_clicked` | `link_name`, `card_alias` |
| `card_details_benefits_viewed` | `card_alias` |
| `card_details_apply_now_clicked` | `card_alias`, `card_name` |
| `card_details_check_eligibility_clicked` | `card_alias`, `card_name` |
| `card_details_compare_clicked` | `card_alias`, `card_name` |

### About Page Events

| event_name | metadata keys |
|---|---|
| `about_page_view` | — |
| `about_subscribe_section_viewed` | — |
| `about_subscribe_clicked` | `destination_url` |


### Super Card Genius (SCG) Events

| event_name | metadata keys |
|---|---|
| `scg_page_view` | `source` |
| `scg_form_started` | — |
| `scg_spends_filled` | `spends` |
| `scg_calculate_clicked` | — |
| `scg_results_view` | `results_count`, `top_card` |
| `scg_result_card_clicked` | `card_alias`, `card_name`, `position` |
| `scg_apply_now_clicked` | `recommended_card`, `card_alias` |
| `scg_reset_clicked` | — |

### Category Card Genius (CCG) Events

| event_name | metadata keys |
|---|---|
| `ccg_page_view` | `source` |
| `ccg_category_selected` | `category` |
| `ccg_spends_filled` | `category`, `spends` |
| `ccg_calculate_clicked` | `category` |
| `ccg_results_view` | `category`, `results_count`, `top_card` |
| `ccg_result_card_clicked` | `card_alias`, `card_name`, `category`, `position` |
| `ccg_apply_now_clicked` | `recommended_card`, `card_alias`, `category` |
| `ccg_reset_clicked` | — |

### Beat My Card (BMC) Events

| event_name | metadata keys |
|---|---|
| `bmc_page_view` | `source` |
| `bmc_card_selected` | `card_name`, `card_alias` |
| `bmc_spends_filled` | `spends` |
| `bmc_reveal_card_clicked` | `current_card` |
| `bmc_results_view` | `current_card`, `recommended_card`, `savings` |
| `bmc_result_card_clicked` | `card_alias`, `card_name` |
| `bmc_apply_now_clicked` | `recommended_card`, `card_alias`, `current_card` |
| `bmc_reset_clicked` | — |

### Eligibility Modal Events

| event_name | metadata keys |
|---|---|
| `eligibility_modal_opened` | `card_alias`, `card_name`, `source` |
| `eligibility_modal_pincode_filled` | `pincode`, `card_alias` |
| `eligibility_modal_income_filled` | `monthly_income`, `card_alias` |
| `eligibility_modal_employment_selected` | `employment_status`, `card_alias` |
| `eligibility_modal_details_filled` | `pincode`, `monthly_income`, `employment_status`, `card_alias` |
| `eligibility_modal_check_clicked` | `card_alias` |
| `eligibility_modal_cancel_clicked` | `card_alias` |
| `eligibility_modal_closed` | `card_alias` |
| `eligibility_modal_submitted` | `card_alias`, `pincode`, `monthly_income`, `employment_status`, `eligible` |
| `eligibility_modal_passed` | `card_alias` |
| `eligibility_modal_failed` | `card_alias`, `reason` |

### Redirect Events

| event_name | metadata keys |
|---|---|
| `redirect_to_url` | `exit_id`, `card_alias`, `source` |

## Defined but not emitted

These helpers exist in `journeyTrack.ts`, but no UI calls them yet. Don't expect data for them.

| event_name | metadata keys |
|---|---|
| `picks_load_more_clicked` | `tab_name` |
| `tools_dropdown_opened` | — |
| `tool_selected` | `tool_name` |
| `scg_compare_clicked` | `card_alias`, `card_name` |
| `ccg_compare_clicked` | `card_alias`, `card_name`, `category` |
| `bmc_compare_clicked` | `card_alias`, `card_name` |
| `apply_redirect` | `card_alias`, `source` |

`picks_load_more_clicked` is not wired because the picks section has no load-more control. It has prev/next arrows only.

## Apply-click beacon (separate from journey events)

When `NEXT_PUBLIC_ENABLE_REDIRECT_ANALYTICS=true`, every apply also sends `navigator.sendBeacon('/api/redirect-click', …)` with:

```json
{ "event": "apply_click", "cardId": "…", "cardName": "…", "bankName": "…", "targetUrl": "…", "click_id": "… (when present)", "timestamp": 0, "userAgent": "…" }
```

> **Gap:** this repo has no `/api/redirect-click` route handler, so the beacon returns 404 when the flag is on. A receiving endpoint has to be added before this data lands anywhere.
