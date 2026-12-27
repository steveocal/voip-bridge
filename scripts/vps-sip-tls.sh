#!/bin/bash
# SIP over TLS + SRTP for desk phones on the PBX (odoo20).
# docs/commercial-plan.md item 4c, after the ext 200 hijack over plain UDP.
#
#   pjsip-phone-bridge.conf: [transport-tls] on 5061/tcp; the pb-sip template
#     sends over it and requires SRTP (media_encryption = sdes).
#   /opt/asterisk/ssl/le/: Let's Encrypt's certificate for $CERT_NAME, copied
#     there (owned by the container's asterisk user, key 600) by a certbot
#     deploy hook, which then restarts Asterisk once no call is up: PJSIP reads
#     a TLS certificate only when it creates the transport.
#   UFW: 5061/tcp open. The pb-sip ACL (desk phone networks set in the
#     dashboard) still decides who may register; fail2ban's asterisk jail
#     already covers 5061.
#
# Not done here: closing 5060/udp to everything but the trunks' addresses.
# Do that once every desk phone is on TLS (see the end of this file).
#
# Run from this machine: bash scripts/vps-sip-tls.sh [ssh host] [cert name]
# Backs up each file it changes; running it again changes nothing.
set -euo pipefail
cd "$(dirname "$0")/.."
HOST=${1:-odoo20}
CERT_NAME=${2:-64.176.184.11.nip.io}

ssh "$HOST" "cat > /tmp/pjsip-phone-bridge.conf.new" < asterisk/pjsip-phone-bridge.conf

ssh "$HOST" "CERT_NAME='$CERT_NAME' bash -s" <<'REMOTE'
set -euo pipefail
AST="docker exec asterisk asterisk -rx"
live=/etc/letsencrypt/live/$CERT_NAME
[ -f "$live/fullchain.pem" ] || { echo "no Let's Encrypt certificate at $live"; exit 1; }

# Deploy hook: copy the certificate where the container sees it, restart
# Asterisk when idle if it changed. Runs after every renewal of any cert, so
# it checks the lineage.
hook=/etc/letsencrypt/renewal-hooks/deploy/asterisk-tls.sh
cat > "$hook.new" <<HOOK
#!/bin/sh
# Written by scripts/vps-sip-tls.sh (voip-bridge).
LIVE=$live
DEST=/opt/asterisk/ssl/le
case "\${RENEWED_LINEAGE:-\$LIVE}" in "\$LIVE") ;; *) exit 0 ;; esac
mkdir -p "\$DEST"
changed=0
for f in fullchain.pem privkey.pem; do
  if ! cmp -s "\$LIVE/\$f" "\$DEST/\$f"; then
    install -m 600 -o 1000 -g 1000 "\$LIVE/\$f" "\$DEST/\$f.new"
    mv "\$DEST/\$f.new" "\$DEST/\$f"; changed=1
  fi
done
chmod 644 "\$DEST/fullchain.pem"
[ "\$changed" = 1 ] && [ -z "\${FIRST_INSTALL:-}" ] && \\
  docker exec asterisk asterisk -rx "core restart when convenient" >/dev/null
exit 0
HOOK
if [ -f "$hook" ] && cmp -s "$hook.new" "$hook"; then rm -f "$hook.new"; echo "$hook: unchanged"
else mv "$hook.new" "$hook"; chmod 755 "$hook"; echo "$hook: installed"; fi
FIRST_INSTALL=1 "$hook"
ls -l /opt/asterisk/ssl/le/

cd /opt/asterisk/config
ts=$(date +%Y%m%d_%H%M%S)
f=pjsip-phone-bridge.conf
if cmp -s /tmp/$f.new $f; then echo "$f: unchanged"; rm -f /tmp/$f.new
else cp -p $f $f.bak_$ts; mv /tmp/$f.new $f; chmod 644 $f; chown 1000:1000 $f; echo "$f: installed"; fi

ufw status | grep -q '^5061/tcp ' || ufw allow 5061/tcp comment 'Asterisk SIP over TLS (desk phones)'

# A new transport is created on reload; an existing one (allow_reload = no)
# only on restart.
$AST "module reload res_pjsip.so" >/dev/null
docker exec -u asterisk asterisk /etc/asterisk/pbx-sync.sh || echo "pbx-sync.sh failed (exit $?)"
if $AST "pjsip show transports" | grep -q 'transport-tls'; then
  $AST "pjsip show transports" | grep -E '^Transport: +transport-'
else
  echo "transport-tls not up yet: run  docker exec asterisk asterisk -rx 'core restart when convenient'"
fi
$AST "pjsip show endpoints" | grep -E '^ *Endpoint: +[0-9]' || true
echo
echo "Check from outside:  openssl s_client -connect $CERT_NAME:5061 -servername $CERT_NAME </dev/null | grep -E 'subject|Verify return'"
REMOTE

# Later, once no desk phone uses UDP: only the trunks may send to 5060/udp.
# Look up their current signalling addresses first (voip.ms london1, Twilio's
# published SIP ranges for ihpltd.pstn.twilio.com), then on the VPS:
#   ufw allow from <trunk net> to any port 5060 proto udp   (one per range)
#   ufw delete allow 5060/udp
# Wrong ranges stop inbound calls, so make a test call straight after.
