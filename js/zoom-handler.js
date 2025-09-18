// Zoom Handler for TechTunes Project
// Prevents elements from falling out of place when zooming

(function() {
    'use strict';
    
    // Store original viewport dimensions
    let originalWidth = window.innerWidth;
    let originalHeight = window.innerHeight;
    
    // Function to fix positioning on zoom
    function fixZoomPositioning() {
        const currentWidth = window.innerWidth;
        const currentHeight = window.innerHeight;
        
        // Calculate zoom level
        const zoomLevel = originalWidth / currentWidth;
        
        // Fix absolutely positioned elements
        const absoluteElements = document.querySelectorAll('[style*="position: absolute"]');
        absoluteElements.forEach(element => {
            const computedStyle = window.getComputedStyle(element);
            const left = computedStyle.left;
            const top = computedStyle.top;
            
            // Convert percentage to pixels and adjust for zoom
            if (left.includes('%')) {
                const leftPercent = parseFloat(left);
                const newLeft = (leftPercent / 100) * currentWidth;
                element.style.left = newLeft + 'px';
            }
            
            if (top.includes('%')) {
                const topPercent = parseFloat(top);
                const newTop = (topPercent / 100) * currentHeight;
                element.style.top = newTop + 'px';
            }
        });
        
        // Fix fixed positioned elements
        const fixedElements = document.querySelectorAll('[style*="position: fixed"]');
        fixedElements.forEach(element => {
            const computedStyle = window.getComputedStyle(element);
            const left = computedStyle.left;
            const top = computedStyle.top;
            
            // Convert percentage to pixels and adjust for zoom
            if (left.includes('%')) {
                const leftPercent = parseFloat(left);
                const newLeft = (leftPercent / 100) * currentWidth;
                element.style.left = newLeft + 'px';
            }
            
            if (top.includes('%')) {
                const topPercent = parseFloat(top);
                const newTop = (topPercent / 100) * currentHeight;
                element.style.top = newTop + 'px';
            }
        });
        
        // Fix background positioning
        const body = document.body;
        if (body.style.backgroundPosition) {
            const bgPos = body.style.backgroundPosition;
            if (bgPos.includes('center')) {
                body.style.backgroundPosition = 'center center';
            }
        }
    }
    
    // Function to handle resize events
    function handleResize() {
        // Debounce the resize handler
        clearTimeout(window.resizeTimeout);
        window.resizeTimeout = setTimeout(() => {
            fixZoomPositioning();
        }, 100);
    }
    
    // Function to handle zoom events
    function handleZoom() {
        // Detect zoom level changes
        const currentWidth = window.innerWidth;
        const zoomLevel = originalWidth / currentWidth;
        
        // If zoom level changed significantly, fix positioning
        if (Math.abs(zoomLevel - 1) > 0.1) {
            fixZoomPositioning();
        }
    }
    
    // Initialize zoom handler
    function initZoomHandler() {
        // Store original dimensions
        originalWidth = window.innerWidth;
        originalHeight = window.innerHeight;
        
        // Add event listeners
        window.addEventListener('resize', handleResize);
        window.addEventListener('orientationchange', handleResize);
        
        // Listen for zoom events (different browsers)
        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', handleZoom);
        }
        
        // Fallback: check zoom periodically
        setInterval(handleZoom, 1000);
        
        // Fix positioning on load
        setTimeout(fixZoomPositioning, 100);
    }
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initZoomHandler);
    } else {
        initZoomHandler();
    }
    
    // Expose functions globally for manual use
    window.TechTunesZoom = {
        fixPositioning: fixZoomPositioning,
        handleResize: handleResize,
        handleZoom: handleZoom
    };
    
})();
