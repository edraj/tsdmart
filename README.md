# Dmart

A TypeScript implementation of the Dmart that depends on axios.

# Setup

make sure you define `axiosDmartInstance` with your axios instance before importing the Dmart class.


## APIs
* `setAxiosInstance(axiosInstance: AxiosInstance)` - Sets the axios instance to be used by the Dmart class.
* `getAxiosInstance() -> AxiosInstance` - Gets the axios instance used by the Dmart class.
* `getBaseUrl() -> string` - Gets the base URL of the Dmart instance.
* `setBaseUrl(baseUrl: string)` - Sets the base URL of the Dmart instance.
* `getHeaders()` - Gets the headers used by the Dmart instance.
* `setHeaders(headers: Record<string, string>)` - Sets the headers used by the Dmart instance.
* `getToken() -> string | null` - Gets the token used by the Dmart instance.
* `setToken(token: string)` - Sets the token used by the Dmart instance.
* `setDeviceId(deviceId: string | null)` / `getDeviceId()` - The device this client signs in from, sent as `X-DeviceId` on `login`/`loginBy` (a body `device_id` wins). dmart 1.7.2+ requires a device for mobile accounts.
* `login(shortname: string, password: string, options?: {otp?, device_id?, webauthn?, totp?, recovery_code?}) -> Promise<LoginResponse>` - Performs a login action (shortname). When it answers `OTP_NEEDED` (115), a code was sent: call again with the same password and `device_id` plus `{otp}`. For an account with a security key or an authenticator app (dmart 1.8.1+), `OTP_NEEDED` carries the step it needs instead, which `secondFactorStep(error)` reads: call again with the password and `{webauthn}`, `{totp}` or `{recovery_code}`. `USER_ISNT_VERIFIED` (11) means the email/phone named is not verified. See `DmartErrorCode`.
* `loginBy(credentials: dict, password: string, options?) -> Promise<LoginResponse>` - Performs a login action but altering the default identifier that you can customise.
* `loginWithSecurityKey(shortname, password, options?) -> Promise<LoginResponse>` - In a browser (dmart 1.8.1+): the password, then the account's security key, in one call. An account without a key signs in with the password alone; any other second step throws as `login` does.
* `loginWithKeyAlone(account: {shortname} | {email} | {msisdn}, answer?) -> Promise<LoginResponse>` - Key-only sign-in (dmart 1.8.1+), for an account that turned it on: the key and its PIN, no password. `keyOnlyChallenge(account)` gives the challenge when you ask the key yourself.
* `getSecondFactors()`, `passkeyProofChallenge()`, `passkeyRegisterChallenge(proof)`, `passkeyRegister(answer, name?)`, `passkeyRename(id, name)`, `passkeyRemove(id, proof)`, `newRecoveryCodes(proof)`, `setKeyOnly(enabled, proof)`, `totpBegin(proof)`, `totpConfirm(setupId, code)`, `totpRemove(proof)` - The signed-in account's security keys, authenticator app, key-only sign-in and recovery codes (dmart 1.8.1+). A change carries `proof`: the password, plus the key's answer to `passkeyProofChallenge()` once the account has a key, or the app's code with an app and no key.
* `signChallenge(challenge)`, `makeKey(challenge)`, `keysSupported()`, `secondFactorStep(error)` - Browser helpers (also from `@edraj/tsdmart/webauthn`): ask the key for dmart's challenge and return the answer dmart takes.
* `loginClientCredentials(clientId: string, clientSecret: string, options?: {resource?, tokenUrl?}) -> Promise<ClientCredentialsToken>` - Signs a service in with its own token (OAuth 2 `client_credentials` at `oidc/token`, dmart 1.8.0+) instead of a bot's password; its integration record in `management/integrations` is the client. The token is renewed shortly before it expires, so a long-running service needs nothing else. `resource` asks for a token addressed to one service (dmart's own API refuses it). A refusal throws with the endpoint's OAuth error (`invalid_client: ...`). `setToken`, `clearToken`, a password login or `logout` ends the renewal.
* `logout() -> Promise<ApiResponse>` - Performs a logout action.
* `otpRequest(request: SendOTPRequest, acceptLanguage: string | null = null) -> Promise<ApiResponse>` - Requests an OTP (One Time Password) for the given `purpose` (`login`, `reset`, `register`, or `verify-contact`), e.g. `Dmart.otpRequest({email: 'john_doe@example.com', purpose: OtpPurpose.login})`.
* `confirmOtp(request: ConfirmOTPRequest) -> Promise<ApiResponse>` - Confirms an OTP code to verify a user's email/msisdn (call after `otpRequest` with purpose `verify-contact`). Changing the address also needs `password`, or `current_code` on an account without one.
* `passwordResetConfirm(request: PasswordResetConfirmRequest) -> Promise<ApiResponse>` - Sets a new password with a code from `otpRequest` purpose `reset`: `{otp, password, shortname | email | msisdn}`.
* `validatePassword(password: string) -> Promise<ApiResponse>` - Validates the password.
* `createUser(request: CreateUserRequest) -> Promise<ActionResponse>` - Registers a new user: `{shortname?: string | "auto", attributes: {email|msisdn, password, email_otp|msisdn_otp, ...}}`. Codes come from `otpRequest` purpose `register`.
* `updateUser(request: ActionRequestRecord) -> Promise<ActionResponse>` - Updates an existing user.
* `checkExisting(prop: string, value: string) -> Promise<ResponseEntry>` - Checks if a user exists.
* `getProfile() -> Promise<ProfileResponse>` - Gets the profile of the current user.
* `getPermissions() -> Promise<Record<string, Permission>>` - Gets the current user's permission map (`GET /user/permissions`, or the profile's copy on a server without that route) and stores it in `localStorage["permissions"]`.
* `query(query: QueryRequest) -> Promise<ApiQueryResponse | null>` - Performs a query action.
* `semanticSearch(request: SemanticSearchRequest) -> Promise<SemanticSearchResponse>` - Natural-language search (`POST /managed/semantic-search`; the server needs pgvector and an embedding provider): `{query, space_name?, subpath?, resource_types?, limit?, mode?, search?, facets?}`. `mode: "hybrid"` (csdmart 1.7.14+) adds the word search and needs `space_name`. `search` takes `@field:value` selectors every hit must meet, and `facets` up to 10 fields whose values are counted over the matched entries into `attributes.facets` (both csdmart 1.8.8+).
* `csv(query: QueryRequest, options?: {preview?: boolean}) -> Promise<string | CsvPreviewResponse>` - Exports the entries as CSV and resolves to the CSV text; `preview: true` returns what the file would hold instead.
* `resourcesFromCsv(request: ResourcesFromCSVRequest) -> Promise<ApiResponse>` - Creates or updates entries from a CSV file; `firstRow` resumes at a row.
* `request(action: ActionRequest) -> Promise<ActionResponse>` - Performs a request action.
* `append(space_name, subpath, shortname, resource_type, {lines} | {rows}) -> Promise<ActionResponse>` - Adds lines to a jsonl attachment or rows to a csv one (csdmart 1.8.3+).
* `retrieveEntry(request: RetrieveEntryRequest, scope: string = "managed") -> Promise<ResponseEntry | null>` - Performs a retrieve action.
* `uploadWithPayload(request: UploadWithPayloadRequest, scope: string = "managed") -> Promise<ApiResponse>` - Uploads a file with a payload.
* `getSpaces() -> Promise<ApiResponse | null>` - Gets the spaces (user query).
* `getChildren(request: GetChildrenRequest) -> Promise<ApiResponse | null>` - Gets the children of a space (user query).
* `getAttachmentUrl(request: GetAttachmentURLRequest, scope: string = "managed") -> string` - Constructs the URL of an attachment.
* `getSpaceHealth(space_name: string, health_type: HealthType | "soft" | "hard" | "all" = HealthType.soft) -> Promise<SpaceHealthResponse>` - Runs a space's health checks (`soft`, `hard` or `all`). Global admins only.
* `getPayload(request: GetPayloadRequest, scope: string = "managed") -> Promise<any>` - Gets the payload of a resource.
* `progressTicket(request: ProgressTicketRequest) -> Promise<ApiQueryResponse & { attributes: { folders_report: Object } }>` - Performs a progress ticket action.
* `submit(request: SubmitRequest) -> Promise<any>` - Submits a record (log/feedback) to Dmart.
* `getManifest() -> Promise<any>` - Gets the manifest of the current instance.
* `getSettings() -> Promise<any>` - Gets the settings of the current instance.
* `getClientConfig() -> Promise<ClientConfigResponse>` - Gets the settings a client should follow (OTP length/timing, query limits, password and username rules). No sign-in needed; dmart 1.6.12+.

# Usage

* Initialize the Dmart instance:
```js
export const dmartAxios = axios.create({
    baseURL: backendURL,
    withCredentials: true,
});
Dmart.setAxiosInstance(dmartAxios);
```

## Manage user

* Create user
```ts
const createUserRequest: ActionRequest = {
    space_name: 'users',
    request_type: RequestType.create,
    records: [
        {
            resource_type: ResourceType.user,
            shortname: 'john_doe', // auto: for auto-generated shortname
            attributes: {
                password: 'my-password',
                is_active: true,
                // email, msisdn, displayname are optional
                email: 'john_doe@example.com',
                msisdn: '1234567890',
                password: 'securePassword123',
                displayname: {en: 'John Doe'},
                // roles is optional
                roles: ['store_manager'],
                // is_msisdn_verified, is_email_verified are optional
                is_msisdn_verified: true,
                is_email_verified: true,
                // is force_password_change is optional
                is_force_password_change: false,
                // payload is optional
                payload: {
                    content_type: 'json',
                    body: {
                        additional_info: 'This is some additional information about the user.'
                    }
                }
            }
        }
    ]
};

const response = await Dmart.createUser(createUserRequest.records[0]);
```

* Login with credentials

```ts
const response = await Dmart.login('john_doe', 'securePassword123');

loginBy({email: 'john_doe@example.com'}, 'securePassword123');

loginBy({msisdn: '1234567890'}, 'securePassword123');
```

* Sign in with a security key or an authenticator app (dmart 1.8.1+)

```ts
// In a browser: the password, then the key.
await Dmart.loginWithSecurityKey('john_doe', 'securePassword123');

// An authenticator app: the password, then its code.
try {
  await Dmart.login('john_doe', 'securePassword123');
} catch (error) {
  const step = secondFactorStep(error);
  if (step?.factors.includes('totp')) await Dmart.login('john_doe', 'securePassword123', {totp: codeFromTheApp});
}

// Key-only sign-in, for an account that turned it on.
await Dmart.loginWithKeyAlone({shortname: 'john_doe'});
```

* Sign a service in with its own token (dmart 1.8.0+), for a Node service:

```ts
await Dmart.loginClientCredentials(process.env.DMART_CLIENT_ID!, process.env.DMART_CLIENT_SECRET!);
const spaces = await Dmart.getSpaces();
```

Don't use it in a browser or a mobile app: a client secret there is a secret anyone can read.

* Get user profile

```ts
const profileResponse = await Dmart.getProfile();
```

* Update user

```ts
const updateUserRequest: ActionRequest = {
    space_name: 'users',
    request_type: RequestType.update,
    records: [
        {
            resource_type: ResourceType.user,
            shortname: 'john_doe',
            attributes: {
                payload: {
                    content_type: 'json',
                    body: {
                        'rotation': 'bi-weekly'
                    }
                }
            }
        }
    ]
};

const response = await Dmart.updateUser(updateUserRequest.records[0]);
```

## Managing entries

* Create entry

```ts
const createRequest: ActionRequest = {
    space_name: 'test_space',
    request_type: RequestType.create,
    records: [
        {
            resource_type: ResourceType.content,
            subpath: '/dummies',
            shortname: 'dummy_001',
            attributes: {
                payload: {
                    content_type: 'json',
                    body: {
                        title: 'Test Dummy Entry',
                        description: 'This is a test dummy entry',
                        status: 'active'
                    }
                }
            }
        }
    ]
};
const response = await Dmart.request(createRequest);
```

* Update entry

```ts
const updateRequest: ActionRequest = {
    space_name: 'test_space',
    request_type: RequestType.update,
    records: [
        {
            resource_type: ResourceType.content,
            subpath: '/dummies',
            shortname: 'dummy_001',
            attributes: {
                payload: {
                    content_type: 'json',
                    body: {
                        status: 'unactive'
                    }
                }
            }
        }
    ]
};
const response = await Dmart.request(createRequest);
```

* Delete entry

```ts
const deleteRequest: ActionRequest = {
    space_name: 'test_space',
    request_type: RequestType.delete,
    records: [
        {
            resource_type: ResourceType.content,
            subpath: '/dummies',
            shortname: 'dummy_001',
            attributes: {}
        }
    ]
};
const response = await Dmart.request(createRequest);
```
