import json

# opens a pilot group file and splits it into separate pilot files
with open("3.json", "r") as file:
    data = json.load(file)

pilots = data["data"]["pilotData"]

for pilot in pilots:
    full_pilot = {
        "EXPORT_TYPE": "Save Pilot",
        "data": pilot
    }

    json_str = json.dumps(full_pilot, indent=4)
    callsign = pilot["callsign"]
    filename = f"{callsign.replace(" ", "").upper()}.json"
    with open(filename, "w") as f:
        f.write(json_str)