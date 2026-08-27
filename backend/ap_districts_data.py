"""
Centralized Andhra Pradesh District to PHC Mapping Configuration for Backend.
"""
from typing import Dict, List, Tuple

AP_DISTRICTS_PHCS: Dict[str, List[str]] = {
    "Alluri Sitarama Raju": [
        "Paderu PHC",
        "Araku Valley PHC",
        "Chintapalli PHC",
        "Rampachodavaram PHC",
        "Maredumilli PHC"
    ],
    "Anakapalli": [
        "Anakapalli PHC",
        "Chodavaram PHC",
        "Yelamanchili PHC",
        "Narsipatnam PHC",
        "Kasimkota PHC"
    ],
    "Ananthapuramu": [
        "Ananthapuramu PHC",
        "Guntakal PHC",
        "Tadipatri PHC",
        "Dharmavaram PHC",
        "Kalyandurg PHC"
    ],
    "Annamayya": [
        "Rayachoti PHC",
        "Madanapalle PHC",
        "Rajampet PHC",
        "B. Kothakota PHC",
        "Pileru PHC"
    ],
    "Bapatla": [
        "Bapatla PHC",
        "Chirala PHC",
        "Repalle PHC",
        "Addanki PHC",
        "Vemuru PHC"
    ],
    "Chittoor": [
        "Chittoor PHC",
        "Palamaner PHC",
        "Nagari PHC",
        "Kuppam PHC",
        "Puthalapattu PHC"
    ],
    "Dr. B. R. Ambedkar Konaseema": [
        "Amalapuram PHC",
        "Ramachandrapuram PHC",
        "Kothapeta PHC",
        "Razole PHC",
        "Mummidivaram PHC"
    ],
    "East Godavari": [
        "Rajahmundry PHC",
        "Kovvur PHC",
        "Nidadavole PHC",
        "Anaparthi PHC",
        "Gopalapuram PHC"
    ],
    "Eluru": [
        "Eluru PHC",
        "Jangareddigudem PHC",
        "Nuzvid PHC",
        "Chintalapudi PHC",
        "Denduluru PHC"
    ],
    "Guntur": [
        "Guntur PHC",
        "Tenali PHC",
        "Mangalagiri PHC",
        "Ponnur PHC",
        "Chebrolu PHC"
    ],
    "Kakinada": [
        "Kakinada PHC",
        "Pithapuram PHC",
        "Tuni PHC",
        "Peddapuram PHC",
        "Samalkota PHC"
    ],
    "Krishna": [
        "Machilipatnam PHC",
        "Gudivada PHC",
        "Pedana PHC",
        "Pamarru PHC",
        "Avanigadda PHC"
    ],
    "Kurnool": [
        "Kurnool PHC",
        "Adoni PHC",
        "Pattikonda PHC",
        "Yemmiganur PHC",
        "Kodumur PHC"
    ],
    "Nandyal": [
        "Nandyal PHC",
        "Allagadda PHC",
        "Atmakur PHC",
        "Banaganapalle PHC",
        "Dhone PHC"
    ],
    "NTR": [
        "Vijayawada PHC",
        "Jaggayyapeta PHC",
        "Nandigama PHC",
        "Mylavaram PHC",
        "Tiruvuru PHC"
    ],
    "Palnadu": [
        "Narasaraopet PHC",
        "Gurazala PHC",
        "Sattenapalle PHC",
        "Vinukonda PHC",
        "Macherla PHC"
    ],
    "Parvathipuram Manyam": [
        "Parvathipuram PHC",
        "Salur PHC",
        "Palakonda PHC",
        "Kurupam PHC",
        "Seethampeta PHC"
    ],
    "Prakasam": [
        "Ongole PHC",
        "Markapur PHC",
        "Giddalur PHC",
        "Kanigiri PHC",
        "Kandukur PHC"
    ],
    "Srikakulam": [
        "Srikakulam PHC",
        "Tekkali PHC",
        "Palasa PHC",
        "Amadalavalasa PHC",
        "Ichchapuram PHC"
    ],
    "Sri Potti Sriramulu Nellore": [
        "Nellore PHC",
        "Kavali PHC",
        "Gudur PHC",
        "Atmakur PHC",
        "Naidupeta PHC"
    ],
    "Sri Sathya Sai": [
        "Puttaparthi PHC",
        "Hindupur PHC",
        "Kadiri PHC",
        "Penukonda PHC",
        "Dharmavaram PHC"
    ],
    "Tirupati": [
        "Tirupati PHC",
        "Renigunta PHC",
        "Chandragiri PHC",
        "Yerpedu PHC",
        "Srikalahasti PHC"
    ],
    "Visakhapatnam": [
        "Visakhapatnam PHC",
        "Bheemunipatnam PHC",
        "Gajuwaka PHC",
        "Pendurthi PHC",
        "Anandapuram PHC"
    ],
    "Vizianagaram": [
        "Vizianagaram PHC",
        "Bobbili PHC",
        "Cheepurupalli PHC",
        "Gajapathinagaram PHC",
        "Nellimarla PHC"
    ],
    "West Godavari": [
        "Bhimavaram PHC",
        "Tadepalligudem PHC",
        "Narasapuram PHC",
        "Tanuku PHC",
        "Palakollu PHC"
    ],
    "YSR Kadapa": [
        "Kadapa PHC",
        "Proddatur PHC",
        "Pulivendula PHC",
        "Rajampet PHC",
        "Badvel PHC"
    ]
}


def validate_district_and_phc(district: str, phc: str) -> Tuple[bool, str]:
    """
    Validates whether district exists in AP districts and PHC belongs to the selected district.
    Returns (is_valid, error_message).
    """
    if not district or not district.strip():
        return False, "District is required."
    
    district_clean = district.strip()
    if district_clean not in AP_DISTRICTS_PHCS:
        return False, f"Invalid district '{district_clean}'. Must be a valid Andhra Pradesh district."
    
    if not phc or not phc.strip():
        return False, "PHC is required."
    
    phc_clean = phc.strip()
    allowed_phcs = AP_DISTRICTS_PHCS[district_clean]
    if phc_clean not in allowed_phcs:
        return False, "Selected PHC does not belong to the selected district."
    
    return True, "Valid"
