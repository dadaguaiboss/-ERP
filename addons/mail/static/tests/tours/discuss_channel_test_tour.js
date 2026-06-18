import { registry } from "@web/core/registry";
import { delay } from "@web/core/utils/concurrency";

registry.category("web_tour.tours").add("discuss_channel_test_tour", {
    steps: () => [
        {
            isActive: ["enterprise"],
            trigger: "a[data-menu-xmlid='mail.menu_root_discuss']",
            content: "Open Discuss App",
            run: "click",
        },
        {
            trigger: ".o-mail-DiscussSearch-inputContainer",
            content:
                "Channels make it easy to organize information across different topics and groups.",
            run: "click",
        },
        {
            trigger: ".o_command_palette_search input",
            content: "Create a channel here.",
            run: `edit SomeChannel_${new Date().getTime()}`,
        },
        {
            trigger: ".o-mail-DiscussCommand-createChannel",
            content: "Create a public or private channel.",
            run: "click",
        },
        {
            trigger: ".o-mail-CreateChannelDialog .btn-primary",
            content: "Create a public or private channel.",
            run: "click",
        },
        {
            trigger: ".o-mail-Composer-input",
            content: "Write a message to the members of the channel here.",
            run: `edit SomeText_${new Date().getTime()}`,
        },
        {
            trigger: ".o-mail-Composer-input",
            content: "Post your message on the thread",
            run: "press Enter",
        },
        {
            trigger:
                ".o-mail-Message[data-persistent] [name='more-action:undefined']:not(:visible)",
            content: "Hover and click to view more actions on the message",
            async run(helpers) {
                await delay(1000);
                await helpers.click();
            },
        },
        {
            trigger: ".o-dropdown-item[name='add-bookmark']",
            content: "click to bookmark your message",
            run: "click",
        },
        {
            trigger: "button[data-mailbox-id='bookmark']",
            content:
                "Once a message has been bookmarked, you can come back and review it at any time here.",
            run: "click",
        },
        {
            trigger: ".o-mail-DiscussSearch-inputContainer",
            content: "Chat with coworkers in real-time using direct messages.",
            run: "click",
        },
    ],
});
