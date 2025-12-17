function(instance, properties, context) {
    const prevTarget = instance.data.targetNumber;
    
    instance.data.targetNumber = properties.target_number || 1000;
    instance.data.startNumber = properties.start_number || 0;
    instance.data.duration = properties.duration || 2000;
    instance.data.prefix = properties.prefix || '';
    instance.data.suffix = properties.suffix || '';
    instance.data.decimalPlaces = properties.decimal_places || 0;
    instance.data.useSeparator = properties.use_separator !== false;
    instance.data.animateOnLoad = properties.animate_on_load !== false;
    instance.data.fontSize = properties.font_size || 48;
    instance.data.textColor = properties.text_color || '#111827';
    instance.data.easing = properties.easing || 'easeOutExpo';

    // Update styles
    if (instance.data.counter) {
        instance.data.counter.style.fontSize = instance.data.fontSize + 'px';
        instance.data.counter.style.color = instance.data.textColor;
    }

    // If target changed, re-animate
    if (prevTarget !== undefined && prevTarget !== instance.data.targetNumber && instance.data.hasAnimated) {
        instance.data.startNumber = prevTarget;
        startAnimation(instance);
    }

    // Initial display without animation
    if (!instance.data.hasAnimated && !instance.data.animateOnLoad) {
        const formatted = formatNumberStatic(
            instance.data.targetNumber,
            instance.data.decimalPlaces,
            instance.data.useSeparator,
            instance.data.prefix,
            instance.data.suffix
        );
        instance.data.counter.textContent = formatted;
    }
}

function formatNumberStatic(num, decimalPlaces, useSeparator, prefix, suffix) {
    let formatted = num.toFixed(decimalPlaces);
    if (useSeparator) {
        const parts = formatted.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        formatted = parts.join('.');
    }
    return prefix + formatted + suffix;
}

function startAnimation(instance) {
    const startNum = instance.data.startNumber || 0;
    const endNum = instance.data.targetNumber || 1000;
    const duration = instance.data.duration || 2000;
    const decimalPlaces = instance.data.decimalPlaces || 0;
    const useSeparator = instance.data.useSeparator !== false;
    const prefix = instance.data.prefix || '';
    const suffix = instance.data.suffix || '';
    const easing = instance.data.easing || 'easeOutExpo';

    instance.publishState('is_animating', true);
    instance.triggerEvent('on_animation_start');

    const startTime = performance.now();

    function easeOutExpo(t) {
        return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function easeInOutQuad(t) {
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    function easeOutBounce(t) {
        const n1 = 7.5625;
        const d1 = 2.75;
        if (t < 1 / d1) return n1 * t * t;
        else if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
        else if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
        else return n1 * (t -= 2.625 / d1) * t + 0.984375;
    }

    function getEasing(t) {
        switch(easing) {
            case 'linear': return t;
            case 'easeInOutQuad': return easeInOutQuad(t);
            case 'easeOutBounce': return easeOutBounce(t);
            default: return easeOutExpo(t);
        }
    }

    function formatNumber(num) {
        let formatted = num.toFixed(decimalPlaces);
        if (useSeparator) {
            const parts = formatted.split('.');
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            formatted = parts.join('.');
        }
        return prefix + formatted + suffix;
    }

    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = getEasing(progress);
        
        const currentValue = startNum + (endNum - startNum) * easedProgress;
        
        instance.data.counter.textContent = formatNumber(currentValue);
        instance.publishState('current_value', Math.round(currentValue * Math.pow(10, decimalPlaces)) / Math.pow(10, decimalPlaces));

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            instance.data.counter.textContent = formatNumber(endNum);
            instance.publishState('current_value', endNum);
            instance.publishState('is_animating', false);
            instance.triggerEvent('on_animation_complete');
        }
    }

    requestAnimationFrame(animate);
}


