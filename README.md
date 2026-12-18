# paseo-pkgs

Community Linux builds of Paseo for x86_64 and aarch64.

- The aarch64 RPM installs the Paseo Electron desktop app. Use [upstream Paseo releases](https://github.com/getpaseo/paseo/releases) for x86_64 RPMs.
- The Linux `.tar.zst` archives ship `paseo` as a single executable with the Node.js runtime, CLI, and daemon.

Download the package for your architecture from [Releases](https://github.com/zhzy0077/paseo-pkgs/releases). For the CLI archive, extract and run:

```sh
tar --zstd -xf Paseo-VERSION-linux-ARCH.tar.zst
./paseo --version
./paseo daemon start
```

The executable needs glibc, libstdc++, and libatomic (`libatomic1` on Debian/Ubuntu, `libatomic` on Fedora). The first run uses `tar` and `gzip` to unpack the bundled runtime into `${XDG_CACHE_HOME:-$HOME/.cache}/paseo-sea`. Install Git to use worktree features. Install agent CLIs, including Claude Code, separately on the daemon host.

The [CLI archive workflow](.github/workflows/publish-cli.yml) runs daily at 06:17 UTC and on manual dispatch. It checks the latest stable upstream release and builds each missing `Paseo-VERSION-linux-ARCH.tar.zst` on its native x86_64 or aarch64 runner. Each build must pass the CLI and daemon smoke test before publication. Reruns fill gaps in the matching release and skip archives already present.

The [desktop RPM workflow](.github/workflows/publish-rpm.yml) runs daily at 06:47 UTC and on manual dispatch. It builds only `Paseo-VERSION-aarch64.rpm` on a native ARM64 runner from the latest stable upstream tag, using upstream's Electron Builder configuration. It skips the build if upstream or this release already has that RPM. Historical downloads remain available.
