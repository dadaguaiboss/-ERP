import { clickOnSave, registerWebsitePreviewTour } from "@website/js/tours/tour_utils";

registerWebsitePreviewTour("blog", {}, () => [
    {
        trigger: "body:not(:has(.o_new_content_menu_choices)) .o_new_content_container > button",
        content: "Click here to add new content to your website.",
        run: "click",
    },
    {
        trigger: 'button[data-module-xml-id="base.module_website_blog"]',
        content: "Select this menu item to create a new blog post.",
        run: "click",
    },
    {
        trigger: 'div[name="name"] input',
        content: "Enter your post's title",
        run: "edit Test",
    },
    {
        trigger: 'div.o_field_widget[name="blog_id"]',
    },
    {
        trigger: "button.o_form_button_save",
        content: "Select the blog you want to add the post to.",
        // Without demo data (and probably in most user cases) there is only
        // one blog so this step would not be needed and would block the
        // tour. We keep the step with "auto: true", so that the main python
        // test still works but never display this to the user anymore. We
        // suppose the user does not need guidance once that modal is
        // opened. Note: if you run the tour via your console without demo
        // data, the tour will thus fail as this will be considered.
        run: "click",
    },
    {
        trigger: ".o_builder_sidebar_open .o-snippets-menu",
    },
    {
        trigger: ':iframe h1[data-oe-expression="blog_post.name"]',
        content: "Edit your title, the subtitle is optional.",
        run: "click",
    },
    {
        trigger: `:iframe #wrap h1[data-oe-expression="blog_post.name"]:not(:contains(''))`,
    },
    {
        trigger: "button[data-action-id='setCoverBackground'][title='Image']",
        content: "Set a blog post cover.",
        run: "click",
    },
    {
        trigger: ".o_select_media_dialog .o_we_search",
        content: 'Search for an image. (eg: type "business")',
    },
    {
        trigger: ".o_select_media_dialog .o_existing_attachment_cell:first .o_button_area",
        content: "Choose an image from the library.",
        run: "click",
    },
    {
        trigger: ":iframe #o_wblog_post_content p",
        content:
            "Write your story here. Use the top toolbar to style your text: add an image or table, set bold or italic, etc. Drag and drop building blocks for more graphical blogs.",
        run: "editor Blog content",
    },
    ...clickOnSave(),
    {
        trigger: ".o_menu_systray_item.o_mobile_preview > a",
        content: "Use this icon to preview your blog post on mobile devices.",
        run: "click",
    },
    {
        trigger: ".o_website_preview.o_is_mobile",
    },
    {
        trigger: ".o_menu_systray_item.o_mobile_preview > a",
        content:
            "Once you have reviewed the content on mobile, you can switch back to the normal view by clicking here again",
        run: "click",
    },
    {
        trigger: ":iframe body:not(.editor_enable)",
    },
    {
        trigger: '.o_menu_systray_item a:contains("Unpublished")',
        content: "Publish your blog post to make it visible to your visitors.",
        run: "click",
    },
    {
        trigger: '.o_menu_systray_item a:contains("Published")',
    },
]);
