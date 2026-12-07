import base64

# Simple 16x16 favicon.ico - black square with white eye
# ICO format: BMP header + DIB header + pixel data

def create_favicon_ico():
    # ICO file structure for 16x16 32-bit BMP
    # ICO header
    ico_header = bytes([
        0x00, 0x00,  # Reserved
        0x01, 0x00,  # Type: 1 (ICO)
        0x01, 0x00,  # Count: 1 image
    ])
    
    # ICONDIRENTRY for 16x16 32-bit image
    icon_entry = bytes([
        0x10,        # Width: 16
        0x10,        # Height: 16
        0x00,        # Colors: 0 (no palette)
        0x00,        # Reserved
        0x01, 0x00,  # Color planes
        0x20, 0x00,  # Bits per pixel: 32
        0x48, 0x00, 0x00, 0x00,  # Size: 16*16*4 + 40 + 4 = 1064 (but we'll use 1088 for alignment)
        0x16, 0x00, 0x00, 0x00,  # Offset: 22 (after headers)
    ])
    
    # BITMAPINFOHEADER (40 bytes)
    dib_header = bytes([
        0x28, 0x00, 0x00, 0x00,  # Size: 40
        0x10, 0x00, 0x00, 0x00,  # Width: 16
        0x20, 0x00, 0x00, 0x00,  # Height: 32 (16 + 16 for XOR and AND masks)
        0x01, 0x00,              # Planes: 1
        0x20, 0x00,              # Bits per pixel: 32
        0x00, 0x00, 0x00, 0x00,  # Compression: none
        0x00, 0x00, 0x00, 0x00,  # Image size: 0
        0x00, 0x00, 0x00, 0x00,  # X pixels per meter
        0x00, 0x00, 0x00, 0x00,  # Y pixels per meter
        0x00, 0x00, 0x00, 0x00,  # Colors used
        0x00, 0x00, 0x00, 0x00,  # Important colors
    ])
    
    # Create 16x16 pixel data (BGRA format, bottom-up)
    # Draw a simple eye design on black background
    pixels = []
    for y in range(15, -1, -1):  # Bottom to top
        for x in range(16):
            # Eye shape - white ellipse with black pupil
            center_x, center_y = 7.5, 7.5
            dx = (x - center_x) / 6.0
            dy = (y - center_y) / 3.5
            dist = dx*dx + dy*dy
            
            if dist <= 1.0:
                # Eye white
                if (x - center_x)**2 + (y - center_y)**2 <= 1.5:
                    # Pupil - black
                    r, g, b = 0, 0, 0
                else:
                    r, g, b = 255, 255, 255
            else:
                # Background - dark blue/purple
                r, g, b = 30, 30, 60
            
            pixels.extend([b, g, r, 255])  # BGRA
    
    pixel_data = bytes(pixels)
    
    # AND mask (1 bit per pixel, padded to 4 bytes per row)
    # 16 bits = 2 bytes per row, padded to 4 bytes
    and_mask = bytes([0x00] * (4 * 16))  # No transparency
    
    # Combine
    ico_data = ico_header + icon_entry + dib_header + pixel_data + and_mask
    
    return ico_data

# Generate and save favicon
favicon_data = create_favicon_ico()
with open('/var/www/noeyes/src/frontend/favicon.ico', 'wb') as f:
    f.write(favicon_data)

print("favicon.ico created successfully!")
