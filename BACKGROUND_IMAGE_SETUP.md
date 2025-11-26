# Background Image Setup for Dihadi-scheduler

## 🎨 **How to Add Your Background Image**

### **Step 1: Add Your Image**
1. Copy your "Dihadi Time" graffiti image to the extension folder
2. Rename it to: `dihadi_time_bg.jpg`
3. Make sure it's in the same folder as `popup.html`

### **Step 2: Image Requirements**
- **Format**: JPG or PNG (JPG recommended for smaller file size)
- **Size**: At least 400x500 pixels (larger is better)
- **Quality**: High quality, clear image
- **Filename**: Must be exactly `dihadi_time_bg.jpg`

### **Step 3: Reload Extension**
1. Go to `chrome://extensions/` or `edge://extensions/`
2. Find "Dihadi-scheduler"
3. Click the refresh/reload button

## 🎯 **Current UI Design**

The popup now features:
- **Graffiti background**: Your "Dihadi Time" image as the background
- **Neon colors**: Pink and cyan gradients matching your design
- **Dark overlay**: Semi-transparent dark layer for readability
- **Glowing effects**: Neon-style button and text effects
- **Blur effects**: Modern backdrop blur for sections

## 🔧 **If Image Doesn't Show**

1. **Check filename**: Must be exactly `dihadi_time_bg.jpg`
2. **Check location**: Must be in the same folder as `popup.html`
3. **Check format**: Use JPG or PNG format
4. **Reload extension**: Always reload after adding the image

## 🎨 **Alternative Setup**

If you prefer a different filename:
1. Rename your image to `dihadi_time_bg.jpg`
2. OR edit `popup.html` line 8 to match your filename:
   ```css
   background: url('your_image_name.jpg') center center;
   ```
