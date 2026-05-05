/**
 * Filter descriptions for the Search Page
 * Provides detailed information for info icons next to filters.
 */

export const CONDITION_DESCRIPTIONS = {
    1: {
        name: "As New",
        description: "An unused item without its original packaging or tags. Item is in perfect condition with no signs of wear."
    },
    2: {
        name: "New",
        description: "A brand-new, unused, unopened, undamaged item in its original packaging (where packaging is applicable)."
    },
    3: {
        name: "Very Good",
        description: "Item has been used but is in very good condition with very few signs of previous use."
    },
    4: {
        name: "Good",
        description: "Item shows some signs of use or minor defects, but is still in good functional condition."
    },
    5: {
        name: "Satisfactory",
        description: "Item shows multiple signs of use or visible defects, but remains functional."
    },
    6: {
        name: "Poor",
        description: "Item is heavily used or has significant defects. May be useful for parts or restoration."
    }
};

export const DISTANCE_INFO = {
    title: "Distance",
    description: "The distance shown is calculated from your current location or saved address to the seller's location. The walking time is an estimate based on average walking speed."
};

export const COLOUR_INFO = {
    title: "Colour",
    description: "The color of the item as described by the seller. Actual color may vary slightly due to lighting and screen settings."
};

export const CONDITION_INFO = {
    title: "Condition",
    intro: "The condition provided for an item helps users to filter the desired items more easily. These guidelines help buyers set expectations regarding cosmetic blemishes, packaging, and item functionality. All items need to have truthful condition!",
    subtitle: "Item conditions (note! You need something else for services):",
    grades: [
        { name: "New",          desc: "Unused, unopened, and in original condition or packaging, with all original accessories, materials and warranties." },
        { name: "As new",       desc: "Unused, in original condition with or without it's packaging, with no signs of wear, and with all original accessories." },
        { name: "Very Good",    desc: "An item used only a little, with minor cosmetic wear, functioning perfectly and looking still very good." },
        { name: "Good",         desc: "Shows consistent use, such as minor scratches, stains, or wear marks, but is fully functional and intact." },
        { name: "Satisfactory", desc: "Heavily used with noticeable signs of wear, such as dents, scratches, but still functional." },
        { name: "Poor",         desc: "Severe damage or heavy wear, such as damaged bindings on books or broken parts, often just barely functional." },
    ],
    footer: "All conditions stated by sellers must be accurate, with up-to-date images and descriptions. Always provide images and descriptions to prevent misunderstandings. If Seller misleads or distorts the condition, the Buyer has the right to return the item."
};

export default {
    condition: CONDITION_DESCRIPTIONS,
    distance: DISTANCE_INFO,
    colour: COLOUR_INFO,
    conditionInfo: CONDITION_INFO,
};
