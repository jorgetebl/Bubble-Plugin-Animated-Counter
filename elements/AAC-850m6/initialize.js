function(instance, context) {
    if (!instance || !instance.canvas) {
        console.error('Animated Counter: Invalid instance or canvas');
        return;
    }

    if (!instance.data) {
        instance.data = {};
    }

    // Create counter element
    const container = document.createElement('div');
    container.className = 'animated-counter-container';
    container.style.cssText = `
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
    `;

    const counter = document.createElement('div');
    counter.className = 'animated-counter';
    counter.style.cssText = `
        font-size: 48px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        text-align: center;
    `;

    container.appendChild(counter);
    instance.canvas.append(container);

    instance.data.counter = counter;
    instance.data.hasAnimated = false;

    // Intersection Observer for animate on visible
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !instance.data.hasAnimated && instance.data.animateOnLoad) {
                instance.data.hasAnimated = true;
                startAnimation(instance);
            }
        });
    }, { threshold: 0.1 });

    observer.observe(container);
    instance.data.observer = observer;

    // Store animation function
    instance.data.startAnimation = () => startAnimation(instance);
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
        if (t < 1 / d1) {
            return n1 * t * t;
        } else if (t < 2 / d1) {
            return n1 * (t -= 1.5 / d1) * t + 0.75;
        } else if (t < 2.5 / d1) {
            return n1 * (t -= 2.25 / d1) * t + 0.9375;
        } else {
            return n1 * (t -= 2.625 / d1) * t + 0.984375;
        }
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


