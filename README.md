# paseo-pkgs

Historical community Linux builds of Paseo for x86_64 and aarch64.

- RPM packages install the Paseo Electron desktop app and provide the `Paseo` command.
- The Linux `.tar.zst` archives ship `paseo` as a single executable with the Node.js runtime, CLI, and daemon.

Download the package for your architecture from [Releases](https://github.com/zhzy0077/paseo-pkgs/releases). For the CLI archive, extract and run:

```sh
tar --zstd -xf Paseo-VERSION-linux-ARCH.tar.zst
./paseo --version
./paseo daemon start
```

The executable needs glibc, libstdc++, and libatomic (`libatomic1` on Debian/Ubuntu, `libatomic` on Fedora). The first run uses `tar` and `gzip` to unpack the bundled runtime into `${XDG_CACHE_HOME:-$HOME/.cache}/paseo-sea`. Install Git to use worktree features. Install agent CLIs, including Claude Code, separately on the daemon host.

The [upstream check](.github/workflows/check-upstream.yml) runs daily and on manual dispatch. Its workflow summary compares the latest stable upstream tag with the last community release and lists native RPM availability. Historical packages and CLI archives remain available from Releases.
