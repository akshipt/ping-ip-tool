import subprocess
from datetime import datetime
from pathlib import Path


def ping_ip(ip: str, count: int = 4) -> str:
    """
    Pings an IP address, saves output to a file in the current directory,
    and returns the ping output.
    """
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_file = Path.cwd() / f"ping_{ip}_{timestamp}.txt"

    try:
        result = subprocess.run(
            ["ping", "-c", str(count), ip],
            capture_output=True,
            text=True,
            check=True
        )
        output = result.stdout
    except subprocess.CalledProcessError as e:
        output = e.stdout + e.stderr

    output_file.write_text(output)

    print(output)
    print(f"\nSaved output to: {output_file}")

    return output
