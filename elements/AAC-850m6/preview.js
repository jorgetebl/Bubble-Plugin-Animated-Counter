function(instance, properties) {
    const container = document.createElement('div');
    container.style.cssText = `
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
    `;

    const counter = document.createElement('div');
    counter.style.cssText = `
        font-size: ${properties.font_size || 48}px;
        font-weight: 700;
        color: ${properties.text_color || '#111827'};
        font-variant-numeric: tabular-nums;
    `;

    const target = properties.target_number || 1000;
    const prefix = properties.prefix || '';
    const suffix = properties.suffix || '';
    const decimals = properties.decimal_places || 0;
    const useSep = properties.use_separator !== false;

    let formatted = target.toFixed(decimals);
    if (useSep) {
        const parts = formatted.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        formatted = parts.join('.');
    }

    counter.textContent = prefix + formatted + suffix;
    container.appendChild(counter);
    instance.canvas.append(container);
}


