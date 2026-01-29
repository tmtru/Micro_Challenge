#!/bin/sh
mkdir -p /tmp/supervisor
exec /usr/bin/supervisord -c /etc/supervisord.conf
