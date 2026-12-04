Configuration Options
=====================

YAML Configuration Files
------------------------

See the `large_image <https://github.com/girder/large_image/blob/master/docs/girder_config_options.rst>`_ documentation for general yaml configuration file details on specifying different values for different users and groups.

.histomicsui_config.yaml
~~~~~~~~~~~~~~~~~~~~~~~~

This is used to specify annotation groups available for marking annotations.  It can also be used to rearrange the various tool panels on the UI.

Annotation Groups
_________________

::

    ---
    annotationGroups:
      # If replaceGroups isn't present or false, groups will be merged with
      # existing groups.  Those that have the same name will be updated.  If
      # true, then all existing groups are removed.
      replaceGroups: true
      # The name of the default group.  If an existing annotation does not have
      # a group, it will be given this group name.
      defaultGroup: default
      groups:
        -
          # The id is required.
          id: default
          # The fillColor and lineColor are of the form
          # "rgb(<red>, <green>, <blue>)" or
          # "rgba(<red>, <green>, <blue>, <alpha>)"
          # where the colors are on a scale of 0 to 255 and the alpha is from
          # 0 to 1.
          fillColor: rgba(0,0,0,0)
          lineColor: rgb(0,0,0)
          # lineWidth is in pixels
          lineWidth: 2
        -
          id: Sample
          # Label is optional.
          label: Sample Label
          fillColor: rgba(0, 0, 0, 0.47)
          lineColor: rgb(255, 80, 238)
          lineWidth: 4
        -
          id: Red
          fillColor: rgba(255, 0, 0, 0.25)
          lineColor: rgb(255, 0, 0)
          lineWidth: 2
          hotkey: r
        -
          id: Green
          fillColor: rgba(0, 128, 0, 0.25)
          lineColor: rgb(0, 128, 0)
          lineWidth: 2
          # patterns can be none, circle, triangle, diamond, flower(number),
          # star(number), jack(number), where number is from 1 to 16.  Not
          # specifying a pattern is the same as none.
          pattern: star5
        -
          id: Blue
          fillColor: rgba(0, 0, 255, 0.25)
          lineColor: rgb(0, 0, 255)
          lineWidth: 2

If a hotkey is specified for a group, it will only be active if the group was loaded from the config file.  That is, moving to another folder where the config file does not apply will disable the hotkey.

Hotkeys
_______

Most keyboard shortcuts can be changed with a ``hotkeys`` section. Each entry names an ``action`` and a ``key``. A key is a single key name, optionally preceded by modifiers joined with ``+`` or ``-``, such as ``r``, ``shift+s``, ``ctrl+alt+x``, ``left``, ``space``, ``esc``, or ``plus``. Modifiers can also be given as ``ctrl``, ``alt``, ``meta``, or ``shift`` values of ``true``. Modifiers that are not listed must not be pressed, except that ``shift`` is ignored for punctuation that needs it to be typed.

If any entry mentions an action, the listed keys replace that action's default keys, and any other action that had one of those keys by default loses it. An action can have more than one key by listing it more than once, and ``key: null`` removes all of its keys.

::

    ---
    hotkeys:
      -
        key: r
        ctrl: true
        action: group
        param: Red
      -
        key: h
        action: pan.left
      -
        key: x
        action: draw.rectangle

The ``group`` action selects the style group named by ``param``. The other actions are:

- Navigation:  ``pan.left ``,  ``pan.right ``,  ``pan.up ``,  ``pan.down ``,  ``zoom.in ``,  ``zoom.out ``,  ``rotate.ccw ``,  ``rotate.cw ``,  ``rotate.0 `` (reset rotation), and  ``zoom.0 ``,  ``zoom.3 ``, ...  ``zoom.18 `` (jump to a zoom level).  For the panning, zooming, and rotating actions, only the base key is set; holding shift or ctrl+shift with it still makes a larger step.
- Annotations:  ``annotations.toggle ``,  ``annotation.create ``,  ``element.edit ``,  ``element.menu ``,  ``select.rectangle ``,  ``select.polygon ``,  ``select.clear ``.
- Drawing:  ``draw.point ``,  ``draw.rectangle ``,  ``draw.ellipse ``,  ``draw.circle ``,  ``draw.polygon ``,  ``draw.line ``,  ``draw.brush ``,  ``draw.reassign ``,  ``draw.finish ``,  ``draw.cancel ``,  ``brush.shape ``,  ``brush.smaller ``,  ``brush.larger ``,  ``group.previous ``,  ``group.next ``,  ``group.exclusive ``.
- Channels and bands:  ``layer.1 `` through  ``layer.20 `` toggle the visibility of that channel or band when compositing in the frame selector.  By default these are ctrl+1 through ctrl+0 and ctrl+alt+1 through ctrl+alt+0.

User Hotkeys
~~~~~~~~~~~~

Logged-in users can choose their own keys from **Keyboard shortcuts** in the user menu.  These are saved as a  ``hotkeys `` section, in the same format as above, in a  ``.histomicsui_user_config.yaml `` file in the user's private folder (normally  ``Private ``; see large_image's per-user configuration files), which can also be edited directly.  If the user makes that folder public, their hotkeys no longer apply.  User hotkeys apply in every folder and take precedence over the folder's config file.  **Reset all** in the dialog removes them.

Text Annotations
________________

When typing a text annotation, the enter key adds a line and control-enter finishes the text.  This can be switched so that enter finishes the text and shift-enter or control-enter adds a line.  Clicking elsewhere always finishes the text, and escape always cancels it.

::

    ---
    textAnnotations:
      # "newline" (the default): enter adds a line and control-enter finishes.
      # "finish": enter finishes and shift-enter or control-enter adds a line.
      enterKey: finish

Unselected Annotation Capacity
______________________________
When annotation elements are selected, the annotations not included in the user's selection have their opacity decreased to 0.33 times their specified opacity. This can be modified:
::
    ---
    # A lower value will make unselected annotations more transparent.
    unselectedOpacityMultiplier: 0.33


UI Settings
___________

The default state of some UI elements can be specified.

::

    settings:
      # The Annotations Labels checkbox can be "default", "on", or "off"
      annotationLabels: on
      # The Annotations Interactive checkbox can be "default", "on", or "off"
      interactiveHover: default

Panel Layout
____________

Panels are the tool controls on either side of the main display.

::

    panelLayout:
      # Each panel listed here must have a name.  The vertical order is the
      # order of this list; panels that are not listed will appear after these
      # "name" is the name of the panel.  There are plugins that can add
      # additional panels, so this list is not exhaustive.  The default panels
      # are:
      #   overview
      #   frame-selector
      #   zoom
      #   metadata
      #   metadataplot
      #   annotation
      #   draw
      #   analysis
      # where analysis is the entire analysis panel set.
      -
        # name is required.  If no panel of that name exists, the entry is
        # ignored.
        name: overview
        # position is one of "default", "left", "right", "hidden"
        position: right
        # state is one of "default", "open", "closed"
        state: open
      - name: metadata
        state: open
      - name: zoom
        state: closed

View Mode
_________

The overall view style can be adjusted.

::

    # The default mode in HistomicsUI is "light mode".  When viewing images
    # that are predominantly dark, it may be desirable to be in "dark mode".
    # Note that dark mode is a synthetic style and not the primary view mode.
    # Some elements may not have as much contrast or have their color shifted
    # in surprising ways.
    viewMode: dark

Girder Configuration
--------------------

There is a histomicsui section that can be added to the Girder configuration file::

    [histomicsui]
    # If restrict_downloads is True, only logged-in users can access download
    # and tiles/images endpoints.  If this is a number, file and item download
    # endpoints can be used by anonymous users for files up to the specified
    # size in bytes.  This setting does not affect logged-in users.
    restrict_downloads = False
