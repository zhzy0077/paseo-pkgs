# paseo-pkgs

Community Linux builds of Paseo for x86_64 and aarch64.

- Historical RPM packages install the Paseo Electron desktop app and provide the `Paseo` command.
- The Linux `.tar.zst` archives ship `paseo` as a single executable with the Node.js runtime, CLI, and daemon.

Download the package for your architecture from [Releases](https://github.com/zhzy0077/paseo-pkgs/releases). For the CLI archive, extract and run:

```sh
tar --zstd -xf Paseo-VERSION-linux-ARCH.tar.zst
./paseo --version
./paseo daemon start
```

The executable needs glibc, libstdc++, and libatomic (`libatomic1` on Debian/Ubuntu, `libatomic` on Fedora). The first run uses `tar` and `gzip` to unpack the bundled runtime into `${XDG_CACHE_HOME:-$HOME/.cache}/paseo-sea`. Install Git to use worktree features. Install agent CLIs, including Claude Code, separately on the daemon host.

The [CLI archive workflow](.github/workflows/publish-cli.yml) runs daily at 06:17 UTC and on manual dispatch. It checks the latest stable upstream release and builds each missing `Paseo-VERSION-linux-ARCH.tar.zst` on its native x86_64 or aarch64 runner. Each build must pass the CLI and daemon smoke test before publication. Reruns fill gaps in the matching release and skip archives already present.

Historical downloads remain available. New desktop RPMs come from [upstream Paseo releases](https://github.com/getpaseo/paseo/releases).
