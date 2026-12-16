# WhatsApp signup

New clients connect their WhatsApp Business account at `/whatsapp`. The button opens Meta's hosted signup page, and Meta sends them back to `/whatsapp/callback`.

## Setup

1. Run `sql/create_whatsapp_accounts.sql` in the Neon SQL editor.
2. In the Meta App Dashboard, choose **Generate link** under Meta-hosted embedded signup. Enter `https://roosly.co.za/whatsapp/callback` as the redirect URI, then copy the link.
3. Set these in Vercel, then redeploy:
   - `META_APP_ID`: `1488337373387692`
   - `META_APP_SECRET`: App settings > Basic > App secret
   - `META_SIGNUP_URL`: the link from step 2
   - `META_SIGNUP_REDIRECT_URI`: `https://roosly.co.za/whatsapp/callback`. It must match the link exactly, so no `www`, even though the site then redirects there
   - `META_WEBHOOK_VERIFY_TOKEN`: any long random string
4. In the App Dashboard's WhatsApp webhook settings, set the callback URL to `https://www.roosly.co.za/api/whatsapp/webhook` (with `www`, because the address without it only redirects), enter the same verify token, and subscribe to `account_update`. An app has one WhatsApp callback URL, so check that nothing else is using it.

## What happens on signup

- The callback exchanges Meta's code for a business token, subscribes our app to the client's account, and saves the account and its phone numbers. The token is not stored.
- The webhook records the account separately, in case the client never makes it back to the site.
- Admins see the result at `/dashboard/whatsapp`. "Signed up, not linked to our app" means only the webhook arrived, so `POST /<WABA_ID>/subscribed_apps` still has to be done.

## Not handled here

- **Syncing WhatsApp Business app users.** Our link has `featureType` set to `whatsapp_business_app_onboarding`, which lets clients keep using the app alongside Cloud API. [Meta's guide](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users) gives 24 hours after signup to sync contacts and message history (`POST /<PHONE_NUMBER_ID>/smb_app_data`), or the client has to be offboarded and sign up again. Each sync can only be run once.
- **Registering the phone number** (`POST /<PHONE_NUMBER_ID>/register`). It sets the client's two-step verification PIN. Numbers already in use with the WhatsApp Business app skip this step.
- **Payment.** Clients add their own payment method in WhatsApp Manager.
- **Getting a token later.** Use `POST /<BUSINESS_ID>/system_user_access_tokens` with `fetch_only=true`, as described in [Meta's hosted signup guide](https://developers.facebook.com/docs/whatsapp/embedded-signup/hosted-es/).
