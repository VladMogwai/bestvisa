# Lead handler: site attribution for the new bestvisa.ru

Status: prepared, **not uploaded**. Upload at the production stage of the new bestvisa.ru, not before.

The new site's forms send two extra fields: `site=bestvisa.ru` and `channel=form`
(`src/scripts/attribution.js`). The live handler ignores unknown fields, so the new forms work
without this change; it only adds a visible mark in amoCRM.

Goal: a deal from the new site is named `[Сайт bestvisa.ru] Заявка …` and has the tag `сайт-bestvisa`.
Requests without `site` (old MODX forms, visabest.pro forwarder) must behave exactly as now.

Live files (read 2026-11-20, line numbers from that version):
- `~/bestvisa.ru/public_html/shared/send_form.php` (26.5 KB)
- `~/bestvisa.ru/public_html/shared/amocrm_api.php` (393 lines)

The whole files are not copied here: they reference config files with the amoCRM token and a Google
Apps Script URL, and the Beget file manager could only be read in small fragments.

## Changes

### 1. `send_form.php`, after the other `$_POST` reads (around line 23)

```php
// New bestvisa.ru marks its leads; only a known value is accepted.
$lead_site = (isset($_POST['site']) && $_POST['site'] === 'bestvisa.ru') ? 'bestvisa.ru' : '';
```

### 2. `send_form.php`, the `$amocrm_api->createLead([...])` call (lines 519–535)

Add one item to the array:

```php
                        'site' => $lead_site,
```

If `$amocrm_config['integration_type'] === 'form'` (the `AmoCrmFormApi::sendLead` branch, line 497),
add the same item there too. Check which branch is active in `amocrm_config.php` before uploading.

### 3. `amocrm_api.php`, `generateLeadName()` (line 280), before `return $name;`

```php
        if (!empty($data['site'])) {
            $name = "[Сайт {$data['site']}] " . $name;
        }
```

### 4. `amocrm_api.php`, `createLead()`, the `$lead_data` array (lines 52–66)

After the array is built, before it is sent (append, so tags the live code already sets stay):

```php
        if (!empty($data['site'])) {
            $lead_data[0]['_embedded']['tags'][] = ['name' => 'сайт-bestvisa'];
        }
```

## Upload steps (production stage)

1. Copy both live files to `~/bestvisa.ru/` (outside `public_html`) with suffix `.bak-<date>`.
2. Apply changes 1–4 through the Beget file manager.
3. Send one TEST lead with `site=bestvisa.ru` by `curl` to `https://bestvisa.ru/shared/send_form.php`;
   check `form_submissions.log` (`AMOCRM SUCCESS`) and the deal name and tag in amoCRM.
4. Send one TEST lead without `site`; the deal must look exactly as before.
5. The owner deletes both TEST deals.

No PHP on the developer machine, so there is no automated test; review the four changes by hand.
