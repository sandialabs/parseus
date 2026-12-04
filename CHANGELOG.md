# [2026.12.04](https://github.com/sandialabs/parseus/compare/v2026.12.01...v2026.12.04) - 2026-12-04

### 🚜 Refactor

- _(zeek)_ rely on CISA icsnpp-modbus for Modbus logging again [_(75e7eee)_](https://github.com/sandialabs/parseus/commit/75e7eee1ccb59c09a401faeaea521e3f92a86c5e) ([PR 23](https://github.com/sandialabs/parseus/pull/23))

### 🎨 Styling

- _(webapp)_ update the parseus home page and sign-in UI [_(c981a26)_](https://github.com/sandialabs/parseus/commit/c981a26bfc00eaf46be2f3ea2a1e97a11c38ad3a) ([PR 21](https://github.com/sandialabs/parseus/pull/21))

# [2026.12.01](https://github.com/sandialabs/parseus/releases/tag/v2026.12.01) - 2026-12-01

### 🚀 Features

- _(ingestors)_ add Zeek Modbus/DNP3 deep packet inspection integration (#4) [_(2bdf312)_](https://github.com/sandialabs/parseus/commit/2bdf312a32e746bfa7917d31742031646545e9a6) ([PR 4](https://github.com/sandialabs/parseus/pull/4))

### 🐛 Bug Fixes

- _(ci)_ unblock the release PR's pytest and codespell checks (#20) [_(8ba9d25)_](https://github.com/sandialabs/parseus/commit/8ba9d250227ad424e11e754ddd08d734e387c9ca) ([PR 20](https://github.com/sandialabs/parseus/pull/20))

- _(webapp)_ populate register and state graph legends (#17) [_(f62071e)_](https://github.com/sandialabs/parseus/commit/f62071ea0874c8bbfd4d5f2fb82c442225abcc39) ([PR 17](https://github.com/sandialabs/parseus/pull/17))

- _(datastore)_ make push() fail loudly and stop mutating shared query (#11) [_(aa1069f)_](https://github.com/sandialabs/parseus/commit/aa1069f2ca65d05d865b08a6e1987e1cf80d925c) ([PR 11](https://github.com/sandialabs/parseus/pull/11))

- _(registers)_ pass back_populate by keyword instead of a logger (#10) [_(f64e06e)_](https://github.com/sandialabs/parseus/commit/f64e06e7180adffaf313a0a9b3562b9e643e6517) ([PR 10](https://github.com/sandialabs/parseus/pull/10))

- _(preprocessors)_ make reg_state value expiration work and stay in order (#8) [_(3c91dce)_](https://github.com/sandialabs/parseus/commit/3c91dce5082f98d46e5a775455ff6666c83214e0) ([PR 8](https://github.com/sandialabs/parseus/pull/8))

- _(docker)_ install compilers in the builder stage so arm64 builds (#16) [_(db88e1a)_](https://github.com/sandialabs/parseus/commit/db88e1ae5523437f97377a4813edb698d788674a) ([PR 16](https://github.com/sandialabs/parseus/pull/16))

- _(registers)_ give hdbscan a writable array so the State tab works (#6) [_(b23ecd2)_](https://github.com/sandialabs/parseus/commit/b23ecd21716c698b37ef3f5403e23656b05d5dcd) ([PR 6](https://github.com/sandialabs/parseus/pull/6))

- _(datastore)_ keep existing query in add_must_sub_query [_(4f5224e)_](https://github.com/sandialabs/parseus/commit/4f5224e4dc8dc2cbc45200801c0dd20264219571) ([PR 9](https://github.com/sandialabs/parseus/pull/9))

### 🚜 Refactor

- _(webapp)_ bring all webapp JS functions under CRAP 10 (#14) [_(77c5498)_](https://github.com/sandialabs/parseus/commit/77c549817525179ab28edc093f906858123a9176) ([PR 14](https://github.com/sandialabs/parseus/pull/14))

- bring every Python function under CRAP 10 (#5) [_(b17a5a9)_](https://github.com/sandialabs/parseus/commit/b17a5a9b9c9b3264ccbbaa95d4ee84ba51945348) ([PR 5](https://github.com/sandialabs/parseus/pull/5))

### 🧪 Testing

- _(e2e)_ add Playwright tests for every webapp page and fix the bugs they found (#18) [_(c037051)_](https://github.com/sandialabs/parseus/commit/c0370513ea7fd61ed1d57199a77f0d60f17a7cd3) ([PR 18](https://github.com/sandialabs/parseus/pull/18))

- _(e2e)_ add a Playwright smoke test for the Registers page (#7) [_(3352872)_](https://github.com/sandialabs/parseus/commit/3352872fbb5223f81098a5bef130b770d80a1e23) ([PR 7](https://github.com/sandialabs/parseus/pull/7))

- _(manage-parseus)_ kill mutation survivors in env-file and manifest helpers (#15) [_(fda8d74)_](https://github.com/sandialabs/parseus/commit/fda8d744d14edd34d44de7c1451dd5d6d526a920) ([PR 15](https://github.com/sandialabs/parseus/pull/15))

- _(manage-parseus)_ kill mutation survivors in config and manifest helpers (#12) [_(20346e4)_](https://github.com/sandialabs/parseus/commit/20346e49cd79e0e2c249c1bc4c26737e3938a90a) ([PR 12](https://github.com/sandialabs/parseus/pull/12))

- make build_paths state-dir assertion host-independent [_(5bfd322)_](https://github.com/sandialabs/parseus/commit/5bfd322486072fda95a796ebdc9c832fb4ec1ce6) ([PR 13](https://github.com/sandialabs/parseus/pull/13))

### ⏩ CI/CD

- _(release)_ adopt releasaurus with CalVer and the phenix-apps contribution workflow (#3) [_(90090c2)_](https://github.com/sandialabs/parseus/commit/90090c285fbcdbe22cb52d224e648daf947120be) ([PR 3](https://github.com/sandialabs/parseus/pull/3))

### ⚙️ Miscellaneous Tasks

- Inital migrations [_(2a71fe6)_](https://github.com/sandialabs/parseus/commit/2a71fe6d8ca9081a0b7829efb45075d602626efc)

- Initial code commit [_(9ac06d2)_](https://github.com/sandialabs/parseus/commit/9ac06d200ebc824a4262d64f78ca801b6517ed3a)

- Initial commit [_(263173a)_](https://github.com/sandialabs/parseus/commit/263173aab57c7fe865fedcadca03b187e402c442)

# [1.0.0](https://github.com/sandialabs/parseus/releases/tag/v1.0.0) - 2026-10-31

Initial public release.

### Added

- Web application for retrieving, analyzing, and visualizing operational technology (OT) security data, backed by an Elasticsearch or OpenSearch datastore.
- **Analytics** app for running supervised and unsupervised analytics against datasets in the datastore, training models from known-good data, and reusing trained models for later runs. Analytics can run on a schedule through Celery.
- 17 built-in analytics, grouped by family:
  - Network anomalies: excessive conversations, new communications, port-scan targets.
  - Host anomalies: unapproved Sysmon devices, users, and IP addresses.
  - OT network: OT protocol (DNP3, Modbus) function-code anomalies.
  - OT internals (PEAT): authentication enumeration and changes to device, firmware, logic, file, I/O, process, and service data.
  - SCPI: command comparison and value-range checks.
- **Alerts** app for tracking, triaging, and resolving alerts generated by Sysmon and SCPI analytics.
- **OT Registers** app for retrieving Modbus register values, visualizing them as line graphs, and analyzing function codes, including HDBSCAN clustering and PCA.
- **PEAT** app for interrogating OT devices (pulling and parsing configuration, firmware, and process logic, plus network scanning), installed with the optional `parseus[pei]` extra.
- Plugin architecture: feature apps and analytics are discovered through the `parseus.apps` and `parseus.analytics` entry-point groups, so external packages can add their own.
- `manage_parseus.py` / `manage-parseus` management tool (Python 3.8+, standard library only) with `install`, `upgrade`, `up`, `down`, `restart`, `status`, `uninstall`, and configuration helper commands.
  - Repository-based and offline bundle-based installation (`make package` produces `dist/parseus-<version>.tar.gz`).
  - HTTPS with generated self-signed or user-provided certificates.
  - Optional systemd unit so the stack starts on boot.
  - Installation manifest that records the installed application version.
- Optional ingestion integrations, enabled with `--integrations`:
  - `gpib`: GPIB-over-Ethernet payload ingestion.
  - `winlog`: Windows event (Winlogbeat-compatible NDJSON) ingestion through Logstash, with 90-day index retention.
- Documentation: [management](docs/MANAGEMENT.md), [development](docs/DEVELOPMENT.md), and [troubleshooting](docs/TROUBLESHOOTING.md) guides, plus integration guides under `deploy/integrations/`.
- Licensed under the GNU General Public License v3 (GPLv3).

### Notes

- Deployment supports Linux (x86_64 / AMD64) only. It requires Docker, Docker Compose v2, and OpenSSL.
- The application source requires Python 3.11 - 3.13.

[Unreleased]: https://github.com/sandialabs/parseus/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/sandialabs/parseus/releases/tag/v1.0.0
