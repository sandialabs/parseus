# Stock Zeek plus CISA's icsnpp-modbus scripts (modbus_detailed.log with register
# values), the Parseus DNP3 point script and a custom Spicy DNP3 analyzer. No zkg: the
# icsnpp-modbus scripts are pinned to one commit and copied in as plain files. The
# zeek/zeek image ships spicyz but no C++ compiler, so the analyzer is compiled in a
# throwaway builder stage and only the resulting .hlto is copied into the final image,
# which stays compiler-free.
#
# Offline builds: the final stage needs only the base image. The builder stage runs
# `apt-get install g++ git` and fetches icsnpp-modbus from GitHub, so building the
# image needs network access once, or a registry/mirror that already holds a built
# parseus-zeek image (offline bundles ship the built image, so nothing is compiled or
# downloaded at install time).
FROM zeek/zeek:9.0.1 AS builder
RUN apt-get update -qq \
 && apt-get install -y -qq --no-install-recommends g++ make cmake git ca-certificates \
 && rm -rf /var/lib/apt/lists/*
COPY spicy/ /src/spicy/
RUN spicyz -o /parseus_dnp3.hlto /src/spicy/parseus_dnp3.spicy /src/spicy/parseus_dnp3.evt

# CISA ICSNPP Modbus (BSD-3-Clause), pinned. Bump both values together.
ARG ICSNPP_MODBUS_REPO=https://github.com/cisagov/icsnpp-modbus
ARG ICSNPP_MODBUS_COMMIT=6dd3dab173169e454a73925d0426d3c019104852
RUN git init -q /src/icsnpp-modbus \
 && git -C /src/icsnpp-modbus fetch -q --depth 1 "$ICSNPP_MODBUS_REPO" "$ICSNPP_MODBUS_COMMIT" \
 && git -C /src/icsnpp-modbus checkout -q FETCH_HEAD \
 && mkdir -p /icsnpp/modbus \
 && cp /src/icsnpp-modbus/scripts/*.zeek /src/icsnpp-modbus/LICENSE.txt /src/icsnpp-modbus/NOTICE.txt /icsnpp/modbus/ \
 && echo "$ICSNPP_MODBUS_COMMIT" > /icsnpp/modbus/COMMIT

FROM zeek/zeek:9.0.1
COPY --from=builder /parseus_dnp3.hlto /opt/parseus/spicy/parseus_dnp3.hlto
COPY --from=builder /icsnpp/ /opt/parseus/icsnpp/
COPY zeek/parseus.zeek /opt/parseus/zeek/parseus.zeek
COPY entrypoint.sh /opt/parseus/entrypoint.sh

RUN chmod 0755 /opt/parseus/entrypoint.sh && mkdir -p /zeek/logs
WORKDIR /zeek/logs
VOLUME /zeek/logs

ENTRYPOINT ["/opt/parseus/entrypoint.sh"]
