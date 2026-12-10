"""Avisa si dos objetos de mod/utileria.js (TIPOS) o dos lugares de mod/fondos.js (LUGARES) tienen el mismo nombre.

ENTRADAS: los archivos mod/utileria.js y mod/fondos.js junto a este script.
SALIDAS:  lista de nombres repetidos con el número de línea de cada definición; termina con error (código 1) si hay alguno.

Uso: python kit/revisa_nombres.py
"""
import os
import re
import sys

KIT = os.path.dirname(os.path.abspath(__file__))
malos = 0
for archivo, clave in (("utileria.js", "TIPOS"), ("fondos.js", "LUGARES")):
    lineas = open(f"{KIT}/mod/{archivo}", encoding="utf-8").read().split("\n")
    vistos = {}
    for n, l in enumerate(lineas, 1):
        m = re.match(rf"  {clave}\.(\w+) = ", l)
        if m:
            vistos.setdefault(m.group(1), []).append(n)
    for nombre, ns in vistos.items():
        if len(ns) > 1:
            malos += 1
            print(f"{archivo}: '{nombre}' está definido en las líneas {ns}")
print("nombres repetidos:", malos)
sys.exit(1 if malos else 0)
