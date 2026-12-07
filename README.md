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

The [upstream check](.github/workflows/check-upstream.yml) runs daily and on manual dispatch. Its workflow summary compares the latest stable upstream tag with the latest community release and lists native RPM availability. Historical packages and CLI archives remain available from Releases.

The manual [Publish standalone Paseo CLI archives](.github/workflows/publish-cli.yml) workflow builds and smoke-tests missing CLI and daemon archives for x86_64 and aarch64, then adds them to the matching release. New desktop RPMs are available from [upstream Paseo releases](https://github.com/getpaseo/paseo/releases) for the architectures listed there.
